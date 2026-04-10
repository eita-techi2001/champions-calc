
import { DamageCalculator } from './calculator';
import { UserPokemonConfig, MetaPokemonVariant } from '../types';
import { Pokemon } from '@smogon/calc';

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
        // Determine stat to optimize based on Move Category or User config
        const dummyRes = this.calc.calculateDamage(user, target, move, isUserTera, isTargetTera, fieldArgs);
        const category = dummyRes.move.category;

        let statKey: 'atk' | 'spa';
        if (category === 'Physical') statKey = 'atk';
        else if (category === 'Special') statKey = 'spa';
        else return { success: false, evs: {}, description: 'Status Move' };

        // Helper: binary search for min SP with a given nature
        // Champions: SP values 0-32 (SP × 8 = EV, handled in calculator.ts)
        const searchWithNature = (natureOverride: string): LineResult | null => {
            let low = 0;
            let high = 32; // Max SP per stat
            let minSp = -1;

            while (low <= high) {
                const mid = Math.floor((low + high) / 2);
                const sp = mid; // SP value (0-32)

                const testUser = JSON.parse(JSON.stringify(user));
                testUser.evs[statKey] = sp;
                testUser.nature = natureOverride;

                const res = this.calc.calculateDamage(testUser, target, move, isUserTera, isTargetTera, fieldArgs);
                const range = res.range();
                const minDamage = range[0];
                const targetHP = res.defender.stats.hp;

                let metCondition = false;
                if (threshold === 'OHKO') {
                    if (minDamage >= targetHP) metCondition = true;
                } else if (threshold === '2HKO') {
                    if (minDamage * 2 >= targetHP) metCondition = true;
                } else if (threshold === '3HKO') {
                    if (minDamage * 3 >= targetHP) metCondition = true;
                } else if (threshold === '4HKO') {
                    if (minDamage * 4 >= targetHP) metCondition = true;
                }

                if (metCondition) {
                    minSp = sp;
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            }

            if (minSp !== -1) {
                const finalUser = JSON.parse(JSON.stringify(user));
                finalUser.evs[statKey] = minSp;
                finalUser.nature = natureOverride;
                const res = this.calc.calculateDamage(finalUser, target, move, isUserTera, isTargetTera, fieldArgs);

                return {
                    success: true,
                    evs: { [statKey]: minSp },
                    stat: res.attacker.stats[statKey],
                    nature: natureOverride !== 'Serious' ? natureOverride : undefined,
                    description: `Min ${statKey.toUpperCase()} SP: ${minSp}`
                };
            }
            return null;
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

    // Helper: check if a specific H/BD EV combo survives the target threshold
    private checkSurvives(
        target: MetaPokemonVariant, user: UserPokemonConfig, move: string,
        category: 'Physical' | 'Special', hpEv: number, defEv: number,
        targetSurvivable: number, isTargetTera: boolean, isUserTera: boolean,
        fieldArgs: any, natureOverride?: string
    ): { survives: boolean, hp: number, defStat: number } {
        const defKey = category === 'Physical' ? 'def' : 'spd';
        const testUser = JSON.parse(JSON.stringify(user));
        if (natureOverride) testUser.nature = natureOverride;
        testUser.evs.hp = hpEv;
        testUser.evs[defKey] = defEv;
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
        fieldArgs: any = {}
    ): LineResult & { thresholdDesc?: string } {
        const defKey = category === 'Physical' ? 'def' : 'spd';

        // Calculate baseline (0 HP / 0 Def) to determine current survivability (neutral nature)
        const baselineUser = JSON.parse(JSON.stringify(user));
        baselineUser.evs.hp = 0;
        baselineUser.evs[defKey] = 0;
        baselineUser.nature = 'Serious';
        const baselineRes = this.calc.calculateReceivedDamage(target, baselineUser, move, isTargetTera, isUserTera, fieldArgs);
        const baselineMaxDmg = baselineRes.range()[1];
        const baselineHP = baselineRes.defender.stats.hp;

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

            // Baseline for this nature
            const baseCheck = this.checkSurvives(target, user, move, category, 0, 0, 1, isTargetTera, isUserTera, fieldArgs, natureOverride);
            const baseRes2 = this.calc.calculateReceivedDamage(target, (() => {
                const u = JSON.parse(JSON.stringify(user));
                if (natureOverride) u.nature = natureOverride;
                u.evs.hp = 0; u.evs[defKey] = 0;
                return u;
            })(), move, isTargetTera, isUserTera, fieldArgs);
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

            // Helper: binary search HP (SP 0-32) for a fixed BD SP value
            // Champions: SP values 0-32, converted to EV (×8) in calculator.ts
            const bsearchHP = (fixedDefSp: number): Candidate | null => {
                // Quick check: does H32 SP + fixedDefSp work?
                const maxCheck = this.checkSurvives(target, user, move, category, 32, fixedDefSp, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                if (!maxCheck.survives) return null;

                // Quick check: does H0 SP + fixedDefSp work?
                const minCheck = this.checkSurvives(target, user, move, category, 0, fixedDefSp, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                if (minCheck.survives) return { hp: 0, def: fixedDefSp, total: fixedDefSp, stat: minCheck.defStat };

                // Binary search for minimum HP SP (1-32)
                let low = 1, high = 32, minH = 32;
                while (low <= high) {
                    const mid = Math.floor((low + high) / 2);
                    const hpSp = mid; // SP value
                    const check = this.checkSurvives(target, user, move, category, hpSp, fixedDefSp, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                    if (check.survives) {
                        minH = mid;
                        high = mid - 1;
                    } else {
                        low = mid + 1;
                    }
                }
                const finalCheck = this.checkSurvives(target, user, move, category, minH, fixedDefSp, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                return { hp: minH, def: fixedDefSp, total: minH + fixedDefSp, stat: finalCheck.defStat };
            };

            // Helper: binary search BD SP for fixed HP=32 SP
            const bsearchDef = (lowDefSp: number, highDefSp: number): Candidate | null => {
                // Quick check: does max BD SP work?
                const maxCheck = this.checkSurvives(target, user, move, category, 32, highDefSp, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                if (!maxCheck.survives) return null;

                let lo = lowDefSp, hi = highDefSp, minD = highDefSp;
                while (lo <= hi) {
                    const mid = Math.floor((lo + hi) / 2);
                    const check = this.checkSurvives(target, user, move, category, 32, mid, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                    if (check.survives) {
                        minD = mid;
                        hi = mid - 1;
                    } else {
                        lo = mid + 1;
                    }
                }
                const finalCheck = this.checkSurvives(target, user, move, category, 32, minD, targetSurvivable, isTargetTera, isUserTera, fieldArgs, natureOverride);
                return { hp: 32, def: minD, total: 32 + minD, stat: finalCheck.defStat };
            };

            // ---- Stage 1: H-focused search with BD SP capped at 3 ----
            const bdCaps = [0, 1, 2, 3]; // SP equivalents of [0, 8, 16, 24] EVs
            for (const bd of bdCaps) {
                const result = bsearchHP(bd);
                if (result) {
                    if (!efficientResult || result.total < efficientResult.total) {
                        efficientResult = result;
                    }
                    // H-focused: prefer low BD
                    if (!bestResult || result.total < bestResult.total || (result.total === bestResult.total && result.hp > bestResult.hp)) {
                        bestResult = result;
                    }
                }
            }

            // ---- Stage 2: H=32 SP fixed, BD 4-32 SP search ----
            if (!bestResult) {
                const result = bsearchDef(4, 32);
                if (result) {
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
                    description: `Min SPs (HP-Biased): H${bestResult.hp} / ${defLabel}${bestResult.def} (Total: ${bestResult.total})`,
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

        return { success: false, evs: {}, description: 'Cannot reach next threshold', thresholdDesc: baselineDesc };
    }
}
