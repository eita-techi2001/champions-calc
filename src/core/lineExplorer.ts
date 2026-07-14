
import { DamageCalculator } from './calculator';
import { UserPokemonConfig, MetaPokemonVariant } from '../types';
import { withEvsAndNature } from '../lib/clone';
import { Move, Generations } from '@smogon/calc';

// Define Threshold Types
export type Threshold = 'OHKO' | '2HKO' | '3HKO' | '4HKO' | 'Survive';

export interface LineResult {
    success: boolean;
    evs: { [key: string]: number }; // e.g. { spa: 124 } or { hp: 252, def: 4 }
    stat?: number; // For offense (or defense now)
    totalEvCost?: number;
    description: string;
    nature?: string; // New: Nature used for the solution
    // Efficiency Comparison Fields
    efficientEvs?: { [key: string]: number };
    efficientTotal?: number;
    efficientStat?: number;
    // True when the result is the "max-invest fallback" (H32 + defKey32 + positive nature)
    // shown because the next guaranteed tier is unreachable. The thresholdDesc will be
    // a 乱数N発 label in this case.
    isMaxFallback?: boolean;
}

const gen9 = Generations.get(9);

// Module-level move category cache — avoids constructing Move / full damage calcs
// just to learn Physical vs Special.
const moveCategoryCache = new Map<string, 'Physical' | 'Special' | 'Status'>();

function getMoveCategory(moveName: string): 'Physical' | 'Special' | 'Status' {
    const cached = moveCategoryCache.get(moveName);
    if (cached) return cached;
    try {
        const cat = new Move(gen9, moveName).category as 'Physical' | 'Special' | 'Status';
        moveCategoryCache.set(moveName, cat);
        return cat;
    } catch {
        moveCategoryCache.set(moveName, 'Status');
        return 'Status';
    }
}

function meetsThreshold(minDamage: number, targetHP: number, threshold: Threshold): boolean {
    if (threshold === 'OHKO') return minDamage >= targetHP;
    if (threshold === '2HKO') return minDamage * 2 >= targetHP;
    if (threshold === '3HKO') return minDamage * 3 >= targetHP;
    if (threshold === '4HKO') return minDamage * 4 >= targetHP;
    return false;
}

export class LineExplorer {
    private calc: DamageCalculator;

    constructor() {
        this.calc = new DamageCalculator();
    }

    // -------------------------------------------------------------------------
    // Offense: Find Min Atk/SpA EV to OHKO/2HKO
    // -------------------------------------------------------------------------
    public findOffensiveLine(
        user: UserPokemonConfig,
        target: MetaPokemonVariant,
        move: string,
        threshold: Threshold = 'OHKO',
        isUserTera: boolean = false,
        isTargetTera: boolean = false,
        fieldArgs: any = {}
    ): LineResult {
        const category = getMoveCategory(move);
        let statKey: 'atk' | 'spa';
        if (category === 'Physical') statKey = 'atk';
        else if (category === 'Special') statKey = 'spa';
        else return { success: false, evs: {}, description: 'Status Move' };

        // Helper: binary search for min SP with a given nature.
        // Champions: SP values 0-32 (SP × 8 = EV, handled in calculator.ts)
        const searchWithNature = (natureOverride: string): LineResult | null => {
            // Fast-fail: if max SP can't hit the threshold, skip the binary search.
            const maxUser = withEvsAndNature(user, { [statKey]: 32 }, natureOverride);
            const maxRes = this.calc.calculateDamage(maxUser, target, move, isUserTera, isTargetTera, fieldArgs);
            const maxRange = maxRes.range();
            const targetHP = maxRes.defender.stats.hp;
            if (!meetsThreshold(maxRange[0], targetHP, threshold)) return null;

            // Fast-success: SP 0 already works
            const zeroUser = withEvsAndNature(user, { [statKey]: 0 }, natureOverride);
            const zeroRes = this.calc.calculateDamage(zeroUser, target, move, isUserTera, isTargetTera, fieldArgs);
            if (meetsThreshold(zeroRes.range()[0], zeroRes.defender.stats.hp, threshold)) {
                return {
                    success: true,
                    evs: { [statKey]: 0 },
                    stat: zeroRes.attacker.stats[statKey],
                    nature: natureOverride !== 'Serious' ? natureOverride : undefined,
                    description: `Min ${statKey.toUpperCase()} SP: 0`
                };
            }

            let low = 1;
            let high = 32;
            let minSp = 32;

            while (low <= high) {
                const mid = (low + high) >> 1;
                const testUser = withEvsAndNature(user, { [statKey]: mid }, natureOverride);
                const res = this.calc.calculateDamage(testUser, target, move, isUserTera, isTargetTera, fieldArgs);
                if (meetsThreshold(res.range()[0], res.defender.stats.hp, threshold)) {
                    minSp = mid;
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            }

            // Final calc for exact attacker stat display
            const finalUser = withEvsAndNature(user, { [statKey]: minSp }, natureOverride);
            const res = this.calc.calculateDamage(finalUser, target, move, isUserTera, isTargetTera, fieldArgs);
            return {
                success: true,
                evs: { [statKey]: minSp },
                stat: res.attacker.stats[statKey],
                nature: natureOverride !== 'Serious' ? natureOverride : undefined,
                description: `Min ${statKey.toUpperCase()} SP: ${minSp}`
            };
        };

        // Pass 1: Neutral nature (no modifier)
        const res1 = searchWithNature('Serious');
        if (res1) return res1;

        // Pass 2: Positive nature (Adamant for physical, Modest for special)
        const positiveNature = statKey === 'atk' ? 'Adamant' : 'Modest';
        const res2 = searchWithNature(positiveNature);
        if (res2) return res2;

        return { success: false, evs: {}, description: 'Cannot achieve threshold with 32 SP' };
    }


    // -------------------------------------------------------------------------
    // Defense: Find Min HP+Def/SpD for Next Threshold
    // Staged binary search approach for performance:
    //   Stage 1: BD={0,4,8,12}, binary search HP 0-252 (H-focused)
    //   Stage 2: H=252 fixed, binary search BD 16-252
    //   Stage 3: Nature boost + 252/252 check
    // -------------------------------------------------------------------------

    // Classify defender's damage tier. Used for the max-invest fallback so we can
    // report e.g. "乱数2発" when no EV spread reaches the next 確定 threshold.
    // Ord: higher = better for defender (確1=1 < 乱数1発=2 < 確2=3 < 乱数2発=4 < ...).
    private classifyTier(minDmg: number, maxDmg: number, hp: number): { tier: string; ord: number } {
        if (maxDmg === 0 || maxDmg * 4 < hp) return { tier: '確5以上', ord: 100 };
        for (let n = 1; n <= 4; n++) {
            if (minDmg * n >= hp) {
                return { tier: `確${n}`, ord: 2 * n - 1 };
            }
            if (maxDmg * n >= hp) {
                return { tier: `乱数${n}発`, ord: 2 * n };
            }
        }
        return { tier: '確5以上', ord: 100 };
    }

    // Helper: check if a specific H/BD EV combo survives the target threshold
    private checkSurvives(
        target: MetaPokemonVariant, user: UserPokemonConfig, move: string,
        category: 'Physical' | 'Special', hpEv: number, defEv: number,
        targetSurvivable: number, isTargetTera: boolean, isUserTera: boolean,
        fieldArgs: any, natureOverride?: string
    ): { survives: boolean, hp: number, defStat: number } {
        const defKey = category === 'Physical' ? 'def' : 'spd';
        const testUser = withEvsAndNature(
            user,
            { hp: hpEv, [defKey]: defEv },
            natureOverride,
        );
        const res = this.calc.calculateReceivedDamage(target, testUser, move, isTargetTera, isUserTera, fieldArgs);
        const maxDmg = res.range()[1];
        const hp = res.defender.stats.hp;
        const defStat = res.defender.stats[defKey];
        return { survives: maxDmg * targetSurvivable < hp, hp, defStat };
    }

    public findDefensiveLine(
        target: MetaPokemonVariant,
        user: UserPokemonConfig,
        move: string,
        category: 'Physical' | 'Special',
        isTargetTera: boolean = false,
        isUserTera: boolean = false,
        fieldArgs: any = {},
        mode: 'hp' | 'bd' = 'hp'
    ): LineResult & { thresholdDesc?: string } {
        const defKey = category === 'Physical' ? 'def' : 'spd';

        // Calculate baseline (0 HP / 0 Def) to determine current survivability (neutral nature)
        const baselineUser = withEvsAndNature(user, { hp: 0, [defKey]: 0 }, 'Serious');
        const baselineRes = this.calc.calculateReceivedDamage(target, baselineUser, move, isTargetTera, isUserTera, fieldArgs);
        const baselineMaxDmg = baselineRes.range()[1];
        const baselineHP = baselineRes.defender.stats.hp;
        const baselineMinDmg = baselineRes.range()[0];

        let baselineSurvivable = 0;
        if (baselineMaxDmg === 0) baselineSurvivable = 999;
        else baselineSurvivable = Math.ceil(baselineHP / baselineMaxDmg) - 1;

        let baselineDesc = '';
        if (baselineSurvivable >= 4) baselineDesc = '確5以上';
        else if (baselineSurvivable <= 0) baselineDesc = '確1';
        else if (baselineSurvivable === 1) baselineDesc = '確2';
        else baselineDesc = `確${baselineSurvivable + 1}`;

        // Staged search with optional nature override
        const runSearch = (natureOverride?: string): LineResult & { thresholdDesc?: string } | null => {
            const currentNature = natureOverride || user.nature;

            // Baseline for this nature — single calc (replaces previous double-calc)
            const baseRes2 = this.calc.calculateReceivedDamage(
                target,
                withEvsAndNature(user, { hp: 0, [defKey]: 0 }, natureOverride),
                move, isTargetTera, isUserTera, fieldArgs
            );
            const baseMaxDmg = baseRes2.range()[1];
            const baseHP = baseRes2.defender.stats.hp;

            if (baseMaxDmg === 0) return { success: false, evs: {}, description: 'Already highly durable', thresholdDesc: '確5以上' };

            const currentSurvivable = Math.ceil(baseHP / baseMaxDmg) - 1;
            if (currentSurvivable >= 4) {
                return { success: false, evs: {}, description: 'Already highly durable', thresholdDesc: '確5以上' };
            }

            const targetSurvivable = currentSurvivable + 1;
            const targetDesc = targetSurvivable === 1 ? '確定耐え' : `確定${targetSurvivable + 1}発`;

            type Candidate = { hp: number, def: number, total: number, stat: number };
            let bestResult: Candidate | null = null;
            let efficientResult: Candidate | null = null;

            // Mode-aware helpers. Primary = stat we binary-search (heavily invested).
            // Secondary = stat we fix at a small cap. In 'hp' mode primary=HP,
            // secondary=BD; in 'bd' mode primary=BD, secondary=HP.
            const packEvs = (primarySp: number, secondarySp: number): [number, number] =>
                mode === 'hp' ? [primarySp, secondarySp] : [secondarySp, primarySp];

            // Binary search primary (0-32) for a fixed secondary SP value.
            const bsearchPrimary = (fixedSecondarySp: number): Candidate | null => {
                const [maxHp, maxDef] = packEvs(32, fixedSecondarySp);
                const maxCheck = this.checkSurvives(target, user, move, category, maxHp, maxDef, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                if (!maxCheck.survives) return null;

                const [minHp, minDef] = packEvs(0, fixedSecondarySp);
                const minCheck = this.checkSurvives(target, user, move, category, minHp, minDef, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                if (minCheck.survives) return { hp: minHp, def: minDef, total: minHp + minDef, stat: minCheck.defStat };

                let low = 1, high = 32, minPrimary = 32;
                while (low <= high) {
                    const mid = (low + high) >> 1;
                    const [hp, def] = packEvs(mid, fixedSecondarySp);
                    const check = this.checkSurvives(target, user, move, category, hp, def, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                    if (check.survives) {
                        minPrimary = mid;
                        high = mid - 1;
                    } else {
                        low = mid + 1;
                    }
                }
                const [fhp, fdef] = packEvs(minPrimary, fixedSecondarySp);
                // Reuse maxCheck's defStat shape: one final verify for exact stat
                const finalCheck = this.checkSurvives(target, user, move, category, fhp, fdef, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                return { hp: fhp, def: fdef, total: fhp + fdef, stat: finalCheck.defStat };
            };

            // Binary search secondary SP with primary fixed at 32 (fallback stage).
            const bsearchSecondary = (lowSecSp: number, highSecSp: number): Candidate | null => {
                const [maxHp, maxDef] = packEvs(32, highSecSp);
                const maxCheck = this.checkSurvives(target, user, move, category, maxHp, maxDef, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                if (!maxCheck.survives) return null;

                let lo = lowSecSp, hi = highSecSp, minSec = highSecSp;
                while (lo <= hi) {
                    const mid = (lo + hi) >> 1;
                    const [hp, def] = packEvs(32, mid);
                    const check = this.checkSurvives(target, user, move, category, hp, def, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                    if (check.survives) {
                        minSec = mid;
                        hi = mid - 1;
                    } else {
                        lo = mid + 1;
                    }
                }
                const [fhp, fdef] = packEvs(32, minSec);
                const finalCheck = this.checkSurvives(target, user, move, category, fhp, fdef, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                return { hp: fhp, def: fdef, total: fhp + fdef, stat: finalCheck.defStat };
            };

            // Post-processing trim: shrink HP/Def SP by 1 as long as `survives` still holds.
            // Covers a real gap in Stage 2 where primary is fixed at 32 — e.g. the Stage 2
            // result H10 B32 can become H10 B31 if B32 and B31 produce identical damage
            // (stat-floor quirk). Also safe for Stage 1 results (binary search is already
            // minimal per fixed secondary, but applying trim handles any edge case).
            const trimCandidate = (c: Candidate): Candidate => {
                let cur = c;
                while (true) {
                    let changed = false;
                    if (cur.hp > 0) {
                        const chk = this.checkSurvives(
                            target, user, move, category, cur.hp - 1, cur.def,
                            targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride
                        );
                        if (chk.survives) {
                            cur = { hp: cur.hp - 1, def: cur.def, total: cur.hp - 1 + cur.def, stat: chk.defStat };
                            changed = true;
                        }
                    }
                    if (cur.def > 0) {
                        const chk = this.checkSurvives(
                            target, user, move, category, cur.hp, cur.def - 1,
                            targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride
                        );
                        if (chk.survives) {
                            cur = { hp: cur.hp, def: cur.def - 1, total: cur.hp + cur.def - 1, stat: chk.defStat };
                            changed = true;
                        }
                    }
                    if (!changed) return cur;
                }
            };

            // ---- Stage 1: primary-focused search with secondary SP capped at [0,1,2] ----
            // 'hp' mode: cap BD at 2 (H振り). 'bd' mode: cap HP at 2 (BD振り).
            const secondaryCaps = [0, 1, 2];
            for (const sec of secondaryCaps) {
                const raw = bsearchPrimary(sec);
                if (raw) {
                    const result = trimCandidate(raw);
                    if (!efficientResult || result.total < efficientResult.total) {
                        efficientResult = result;
                    }
                    // Prefer keeping the secondary stat low (high primary) on ties.
                    const primaryOf = (c: Candidate) => mode === 'hp' ? c.hp : c.def;
                    if (!bestResult || result.total < bestResult.total || (result.total === bestResult.total && primaryOf(result) > primaryOf(bestResult))) {
                        bestResult = result;
                    }
                }
            }

            // ---- Stage 2: primary=32 SP fixed, secondary 3-32 SP search ----
            if (!bestResult) {
                const raw = bsearchSecondary(3, 32);
                if (raw) {
                    const result = trimCandidate(raw);
                    bestResult = result;
                    if (!efficientResult || result.total < efficientResult.total) {
                        efficientResult = result;
                    }
                }
            }

            if (bestResult && efficientResult) {
                const defLabel = defKey === 'def' ? 'B' : 'D';
                return {
                    success: true,
                    evs: { hp: bestResult.hp, [defKey]: bestResult.def },
                    stat: bestResult.stat,
                    nature: currentNature,
                    totalEvCost: bestResult.total,
                    description: `Min SPs (${mode === 'hp' ? 'HP-Biased' : 'BD-Biased'}): H${bestResult.hp} / ${defLabel}${bestResult.def} (Total: ${bestResult.total})`,
                    thresholdDesc: targetDesc,
                    efficientEvs: { hp: efficientResult.hp, [defKey]: efficientResult.def },
                    efficientTotal: efficientResult.total,
                    efficientStat: efficientResult.stat
                };
            }
            return null;
        };

        // Pass 1: Neutral Nature (no nature modifier)
        const res1 = runSearch('Serious');
        if (res1 && res1.success) return res1;
        if (res1 && res1.thresholdDesc === '確5以上') return res1;

        // Pass 2: Positive Nature (Bold / Calm)
        const positiveNature = category === 'Physical' ? 'Bold' : 'Calm';
        const res2 = runSearch(positiveNature);

        if (res2 && res2.success) return res2;
        if (res2 && res2.thresholdDesc === '確5以上') return res2;

        // Fallback: 次の確定閾値に届かないときだけ、最大特化(H32 / defKey=32 / 補正あり)
        // の乱数状態を算出し、baseline より tier が改善していれば「H32 ??32 (乱数N発)」として返す。
        // H振り mode のみで実行 — BD振り mode では別軸の答えにならないため省略。
        if (mode === 'hp') {
            const fallbackUser = withEvsAndNature(user, { hp: 32, [defKey]: 32 }, positiveNature);
            const fbRes = this.calc.calculateReceivedDamage(target, fallbackUser, move, isTargetTera, isUserTera, fieldArgs);
            const [fbMin, fbMax] = fbRes.range();
            const fbHP = fbRes.defender.stats.hp;
            const fbTier = this.classifyTier(fbMin, fbMax, fbHP);
            const baseTier = this.classifyTier(baselineMinDmg, baselineMaxDmg, baselineHP);

            if (fbTier.ord > baseTier.ord) {
                const defStat = fbRes.defender.stats[defKey];
                const defLabel = defKey === 'def' ? 'B' : 'D';
                return {
                    success: true,
                    evs: { hp: 32, [defKey]: 32 },
                    stat: defStat,
                    nature: positiveNature,
                    totalEvCost: 64,
                    description: `Max invest: H32 / ${defLabel}32`,
                    thresholdDesc: fbTier.tier,
                    efficientEvs: { hp: 32, [defKey]: 32 },
                    efficientTotal: 64,
                    efficientStat: defStat,
                    isMaxFallback: true,
                };
            }
        }

        return { success: false, evs: {}, description: 'Cannot reach next threshold', thresholdDesc: baselineDesc };
    }
}
