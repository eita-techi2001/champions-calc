
import { DamageCalculator } from '@/core/calculator';
import { MetaPokemons } from '@/data/meta_pokemons';
import { UserPokemonConfig, MetaPokemonVariant, CalculationSettings, VariantFilterMode } from '@/types';
import { t, tType, translateText } from '@/core/translator';
import { LineExplorer } from '@/core/lineExplorer';
import { expandAbilityVariants, hasAbilityVariants } from '@/lib/opponentVariants';
import { getMegaData } from '@/data/mega_evolutions';
import { clonePokeConfig, withEvsAndNature } from '@/lib/clone';
import * as calcLib from '@smogon/calc';

const gen9Cached = calcLib.Generations.get(9);
const baseStatsCache = new Map<string, Record<string, number>>();

/** 種族値を取得。メガシンカ形態の場合は正しいメガ後の種族値を返す */
function getSpeciesBaseStats(species: string): Record<string, number> {
    const cached = baseStatsCache.get(species);
    if (cached) return cached;
    const megaData = getMegaData(species);
    if (megaData) {
        const stats = megaData.baseStats as any;
        baseStatsCache.set(species, stats);
        return stats;
    }
    const dummy = new (calcLib.Pokemon)(gen9Cached, species);
    const stats = (dummy as any).bs || (dummy.species as any).bs || (dummy.species as any).baseStats;
    baseStatsCache.set(species, stats);
    return stats;
}

/** Drop heavy Phase-1 context objects before sending results to the client. */
function stripMetaContext(rows: any[] | undefined) {
    if (!rows) return;
    for (const r of rows) {
        if (r?._meta?.context) {
            delete r._meta.context;
        }
    }
}

// Champions: Type effectiveness label helper
// Returns label for 4x ("ばつぐん×2") and 0.25x ("いまひとつ×2") matchups
function getChampionsTypeLabel(result: any): string {
    try {
        const moveType = result.move?.type;
        const defenderTypes: string[] = result.defender?.types || [];
        if (!moveType || defenderTypes.length === 0) return '';
        const gen = calcLib.Generations.get(9);
        const typeData = gen.types.get(moveType as any);
        if (!typeData) return '';
        const mult = defenderTypes.reduce((acc: number, t: string) => {
            if (!t || t === '???') return acc;
            const eff = (typeData.effectiveness as any)[t];
            return acc * (eff ?? 1);
        }, 1);
        if (mult >= 4) return ' [ばつぐん×2]';
        if (mult <= 0 || mult === 0) return ' [無効]';
        if (mult <= 0.25) return ' [いまひとつ×2]';
        return '';
    } catch {
        return '';
    }
}

// Returns Japanese labels for abilities that are actively boosting/reducing the damage
// number for this specific row. Conditions are checked so the label only appears when
// the ability is actually "triggered" (e.g. STAB match for Adaptability, contact for
// Tough Claws, abilityOn for pinch abilities like Blaze).
function getActiveAbilityLabels(opts: {
    atkAbility?: string;
    defAbility?: string;
    move: any;
    attackerTypes: string[];
    attackerStatus?: string;
    attackerAbilityOn?: boolean;
    isAttackerOpponent?: boolean;
}): string[] {
    const { atkAbility = '', defAbility = '', move, attackerTypes, attackerStatus, attackerAbilityOn, isAttackerOpponent } = opts;
    const out: string[] = [];
    const moveType = move?.type;
    const flags = move?.flags || {};
    const cat = move?.category;
    const prefix = isAttackerOpponent ? '相手' : '';

    const triggers: Array<[string, boolean]> = [
        ['Adaptability', !!moveType && attackerTypes.includes(moveType)],
        ['Tough Claws', !!flags.contact],
        ['Iron Fist', !!flags.punch],
        ['Strong Jaw', !!flags.bite],
        ['Mega Launcher', !!flags.pulse],
        ['Sharpness', !!flags.slicing],
        ['Punk Rock', !!flags.sound],
        ['Reckless', (!!move?.recoil || !!move?.hasCrashDamage || !!move?.mindBlownRecoil) && !move?.struggleRecoil],
        ['Sheer Force', !!move?.secondaries],
        ['Huge Power', cat === 'Physical'],
        ['Pure Power', cat === 'Physical'],
        ['Blaze', !!attackerAbilityOn && moveType === 'Fire'],
        ['Torrent', !!attackerAbilityOn && moveType === 'Water'],
        ['Overgrow', !!attackerAbilityOn && moveType === 'Grass'],
        ['Swarm', !!attackerAbilityOn && moveType === 'Bug'],
        ['Guts', (!!attackerAbilityOn || !!attackerStatus) && cat === 'Physical'],
        ['Flare Boost', (!!attackerAbilityOn || attackerStatus === 'brn') && cat === 'Special'],
        ['Toxic Boost', (!!attackerAbilityOn || attackerStatus === 'psn' || attackerStatus === 'tox') && cat === 'Physical'],
    ];
    for (const [ability, active] of triggers) {
        if (atkAbility === ability && active) out.push(prefix + t(ability));
    }

    // Aura abilities act on either side, affecting the move's type globally.
    const checkAura = (auraName: string, type: string) => {
        if (moveType !== type) return;
        if (atkAbility !== auraName && defAbility !== auraName) return;
        out.push(t(auraName));
        if (atkAbility === 'Aura Break' || defAbility === 'Aura Break') {
            out.push(t('Aura Break'));
        }
    };
    checkAura('Fairy Aura', 'Fairy');
    checkAura('Dark Aura', 'Dark');

    return out;
}

// Helper: Calculate Level 50 Stat - Champions SP system (evs field stores SP 0-32, IV always 31)
function calcRealStatWithBase(base: number, sp: number, iv: number = 31, natureMult: number = 1.0, isHp: boolean = false): number {
    // Champions: SP×8 = EV, EV/4 = SP×2 for the stat formula
    const evComponent = sp * 2;
    if (isHp) {
        return Math.floor((base * 2 + iv + evComponent) * 50 / 100) + 50 + 10;
    } else {
        const val = Math.floor((base * 2 + iv + evComponent) * 50 / 100) + 5;
        return Math.floor(val * natureMult);
    }
}

// Helper: Format Value
const formatVal = (val: string) => (!val || val === 'undefined') ? '-' : val;

// Helper: Filter Logic
const isInactiveLabel = (label: string) => {
    if (!label) return false;
    const inactiveKeywords = ['(Inactive)', '(No ', '(なし)', '(未発動)', '(つぶれ)', '(Broken)'];
    // Note: 'No ' covers 'No Intimidate', 'No Sand', etc.
    return inactiveKeywords.some(k => label.includes(k));
};

const filterVariantsByMode = (variants: any[], mode: VariantFilterMode, getLabel: (v: any) => string) => {
    if (mode === 'default') return variants;

    // Group by base species/identity to handle fallback?
    // User variants are generated from branches.
    // Opponents are flat list.
    // This helper is generic.

    if (mode === 'active-only') {
        return variants.filter(v => !isInactiveLabel(getLabel(v)));
    }
    if (mode === 'inactive-only') {
        const filtered = variants.filter(v => isInactiveLabel(getLabel(v)));
        return filtered.length > 0 ? filtered : variants; // Fallback to base if no inactive variant exists
    }
    return variants;
};

// ... deduplicateResults ... (unchanged)
export function deduplicateResults(results: any[], uniqueKeys: string[]): any[] {
    const seen = new Set<string>();
    return results.filter(row => {
        const signatureParts = uniqueKeys.map(k => {
            if (k === '相手テラスタル' || k === '自分テラスタル' || k === '状況' || k === '詳細') return '';
            return String(row[k] || '');
        });
        const signature = signatureParts.join('|');
        if (seen.has(signature)) return false;
        seen.add(signature);
        return true;
    });
}
// ... filterRedundantSameResult ... (unchanged - referencing lines 38-107)
export function filterRedundantSameResult(results: any[]): any[] {
    const groups = new Map<string, any[]>();
    const labelsToStrip = [
        '(特化)', '(準特化)', '(4振り)', '(1SP振り)',
        '(GF)', '(EF)', '(PF)',
        '(Sun)', '(Rain)', '(Sand)', '(Snow)',
        '(Sun+Boost)', '(Rain+Boost)', '(EF+Boost)', '(PF+Boost)',
        '(Intimidate)', '(No Intimidate)', '(Active)', '(Inactive)',
        '(No Field)', '(No Sun)', '(No Rain)',
        '(発動)', '(MF)'
    ];

    for (const row of results) {
        let speciesBase = row['相手'];
        for (const label of labelsToStrip) {
            speciesBase = speciesBase.split(label).join('');
        }
        speciesBase = speciesBase.trim();
        // Group by Name, Move, AND Damage (as requested by user)
        // usage of _meta.minDmg ensures different outcomes are kept.
        const key = `${speciesBase}|${row['技']}|${row['_meta']?.minDmg}`;

        if (!groups.has(key)) {
            groups.set(key, []);
        }
        groups.get(key)!.push(row);
    }

    const finalRows: any[] = [];
    for (const [key, rows] of groups) {
        const evGroups = new Map<number, any[]>();
        for (const r of rows) {
            const total = Number(r['合計SP'] || 0);
            if (!evGroups.has(total)) {
                evGroups.set(total, []);
            }
            evGroups.get(total)!.push(r);
        }

        for (const [ev, sameResultRows] of evGroups) {
            if (sameResultRows.length === 1) {
                finalRows.push(sameResultRows[0]);
            } else {
                sameResultRows.sort((a, b) => {
                    const getPenalty = (row: any) => {
                        let penalty = 0;
                        if (row['特性'] && row['特性'] !== '-') penalty += 1000;
                        if (row['自分テラスタル'] && row['自分テラスタル'] !== '-') penalty += 500;
                        if (row['相手テラスタル'] && row['相手テラスタル'] !== '-') penalty += 100;
                        const priorityOrder = ['(特化)', '(準特化)', '(1SP振り)', ''];
                        const name = row['相手'];
                        let pIndex = 99;
                        for (let i = 0; i < priorityOrder.length; i++) {
                            if (name.includes(priorityOrder[i])) {
                                pIndex = i;
                                break;
                            }
                        }
                        penalty += pIndex;
                        return penalty;
                    };
                    return getPenalty(a) - getPenalty(b);
                });
                finalRows.push(sameResultRows[0]);
            }
        }
    }
    return finalRows;
}

import { GlobalFieldState } from '@/types';

export async function calculateDamageForConfig(baseUserPoke: UserPokemonConfig, globalField?: GlobalFieldState, opponentOverrides?: UserPokemonConfig[], settings?: CalculationSettings) {
    const calc = new DamageCalculator();
    const explorer = new LineExplorer();
    const gen = 9;
    const baseFieldArgs: any = {
        isSpreadDamage: globalField?.global?.isSpreadDamage ?? true,
        multiHitCount: globalField?.global?.multiHitCount ?? 5,
        faintedTeammates: globalField?.global?.faintedTeammates ?? 0
    }; // Placeholder for future manual field config

    // Prepare Targets (Opponents)
    // If opponentsList (formerly opponentOverrides) is provided, use it directly.
    // The frontend is now responsible for combining Defaults + Customs and handling Labels.
    let fullTargets: any[] = opponentOverrides && opponentOverrides.length > 0
        ? opponentOverrides
        : [...MetaPokemons];

    // Filter Targets based on Variant Mode (Ability)
    // Need to group by "Base Species" to apply Fallback logic correctly?
    // Or just filter naively. Logic: "inactive-only" keeps Inactives. If no Inactive, keep Base.
    // "Base" is defined by... having same species?
    // MetaPokemons come in blocks.
    // Simplest: Filter. If list becomes empty, user gets nothing - BAD.
    // Fallback logic in `filterVariantsByMode` expects an array of variants for ONE entity.
    // Here we have an array of ALL entities.
    // We should group by ID or Species to apply filter per-Pokemon.
    // IDs are present in MetaPokemons/Overrides.

    const settingsAbilityMode = settings?.abilityVariantMode || 'default';

    let targets: any[] = [];
    if (settingsAbilityMode === 'default') {
        targets = fullTargets;
    } else {
        const grouped = new Map<string, any[]>();
        for (const t of fullTargets) {
            // Group by Species Name (approximate grouping for variants)
            // Or use ID if available? MetaPokemons have IDs.
            // But we want to group "Landorus-T" and "Landorus-T (Intimidate)" together.
            const key = t.species;
            if (!grouped.has(key)) grouped.set(key, []);
            grouped.get(key)!.push(t);
        }

        for (const [key, group] of grouped) {
            const filtered = filterVariantsByMode(group, settingsAbilityMode, (v) => v.extraLabel || (v.customLabel ? `(${v.customLabel})` : '') || '');
            targets.push(...filtered);
        }
    }

    const userSpeciesTranslated = t(baseUserPoke.species);

    // Fetch Base Stats dynamically (Mega forms use their Mega stats)
    const dummyPoke = new (calcLib.Pokemon)(calcLib.Generations.get(gen), getMegaData(baseUserPoke.species)?.baseSpecies || baseUserPoke.species);
    let baseStats = getSpeciesBaseStats(baseUserPoke.species);
    if (!baseStats) {
        throw new Error(`Could not find base stats for ${baseUserPoke.species}`);
    }

    // Internal helper to use CURRENT pokemon's base stats
    const calcStat = (stat: 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe', ev: number, iv: number = 31, natureMult: number = 1.0): number => {
        const isHp = stat === 'hp';
        const base = baseStats[stat];
        return calcRealStatWithBase(base, ev, iv, natureMult, isHp);
    };


    // Define user variants through the same expansion path as opponents.
    const generateUserVariants = (user: UserPokemonConfig) => {
        if (!hasAbilityVariants(user.ability)) {
            // Default Case: Protosynthesis/Quark Drive check for Item
            // If No Item/Field, they are Inactive.
            // If User has Booster Energy, we should probably just return a standard variant?
            // Protosynthesis/Quark Drive rely on run-time check in checkParadox.
            // But if we want to show 'Active' status in UI like 'Orichalcum Pulse', we might need to be clever.
            // However, Orichalcum Pulse SETS field. Proto/Quark RESPOND to it.
            // For now, return default.
            if (baseUserPoke.species === 'Tornadus') {
                return [
                    { label: '', overrides: {} },
                    { label: '(襷)', overrides: { item: 'Focus Sash' } }
                ];
            }
            return [{ label: '', overrides: {} }];
        }

        const baseVariant: MetaPokemonVariant = {
            species: user.species,
            item: user.item,
            nature: user.nature,
            ability: user.ability,
            evs: user.evs,
            moves: user.moves,
            teraType: user.teraType
        };

        const branches = expandAbilityVariants(baseVariant);
        return branches.map(b => {
            // Map MetaPokemonVariant back to { label, overrides } structure
            // The overrides needed are: forcedField (handled in loop), boosts, overrides (abilityOn)
            // We need to pass 'forcedField' to the loop
            return {
                label: b.extraLabel || '',
                forcedField: b.forcedField,
                overrides: {
                    overrides: b.overrides || {}, // abilityOn etc
                    boosts: (b as any).boosts,
                    status: (b as any).overrides?.status // Handling status manually or via overrides?
                }
            };
        });
    };

    let userVariants: { label: string, overrides: any, forcedField?: any }[] = generateUserVariants(baseUserPoke);
    userVariants = filterVariantsByMode(userVariants, settings?.abilityVariantMode || 'default', (v) => v.label);


    const RELEVANT_ABILITIES = new Set([
        // Offensive
        'Protosynthesis', 'Quark Drive', 'Hadron Engine', 'Orichalcum Pulse',
        'Sword of Ruin', 'Beads of Ruin', 'Intrepid Sword', 'Transistor', 'Dragon\'s Maw',
        'Rocky Payload', 'Steelworker', 'Sharpness', 'Supreme Overlord', 'Protean', 'Libero',
        'Adaptability', 'Technician', 'Sheer Force', 'Tough Claws', 'Sniper', 'Tinted Lens',
        'Reckless', 'Guts', 'Toxic Boost', 'Flare Boost', 'Flash Fire', 'Solar Power',
        'Sand Force', 'Punk Rock', 'Stakeout', 'Analytic', 'Huge Power', 'Pure Power',
        'Gorilla Tactics', 'Hustle', 'Defiant', 'Competitive', 'Moxie', 'Soul-Heart',
        'Beast Boost', 'Grim Neigh', 'Chilling Neigh', 'Download', 'Aerilate', 'Pixilate', 'Refrigerate', 'Galvanize',
        'Mega Launcher', 'Strong Jaw', 'Fur Coat', 'Ice Scales', 'Fluffy', 'Multiscale', 'Shadow Shield',
        'Prism Armor', 'Filter', 'Solid Rock', 'Wonder Guard', 'Levitate', 'Earth Eater', 'Volt Absorb',
        'Water Absorb', 'Sap Sipper', 'Lightning Rod', 'Storm Drain', 'Dry Skin', 'Heatproof', 'Thick Fat',
        'Purifying Salt', 'Well-Baked Body', 'Good as Gold', 'Magic Guard', 'Unaware',
        // Weather/Terrain
        'Drought', 'Drizzle', 'Sand Stream', 'Snow Warning', 'Grassy Surge', 'Electric Surge', 'Misty Surge', 'Psychic Surge',
        // Notable
        'Intimidate', 'Slow Start', 'Defeatist',
        // Aura
        'Fairy Aura', 'Dark Aura', 'Aura Break',
        // Berry Prevention
        'Unnerve', 'As One (Glastrier)', 'As One (Spectrier)'
    ]);

    const getDisplayAbility = (ability: string, extraLabel: string, item: string | undefined, weather: string | undefined, terrain: string | undefined) => {
        // 1. Check Explicit Inactive Labels
        if (extraLabel && (
            extraLabel.includes('Inactive') || extraLabel.includes('未発動') ||
            extraLabel.includes('No ') || extraLabel.includes('なし') ||
            extraLabel.includes('Broken')
        )) {
            return '-';
        }

        // 2. Check Specific Activation Logic for Implicit Abilities (Proto/Quark)
        if (ability === 'Protosynthesis') {
            const isActive = item === 'Booster Energy' || weather === 'Sun' || weather === 'Harsh Sunshine';
            return isActive ? t('Protosynthesis') : '-';
        }
        if (ability === 'Quark Drive') {
            const isActive = item === 'Booster Energy' || terrain === 'Electric';
            return isActive ? t('Quark Drive') : '-';
        }

        // 3. Check Relevance Whitelist
        // We check English name (ability) against Set
        // Note: 'ability' arg might be Japanese if already translated?
        // The calling code passes `effectiveAttacker.ability` which is usually English from Calc.
        // But `t()` maps it.
        // Logic: If we can't find it in Relevant Set, assume irrelevant.
        // But we need to handle case where 'ability' is '-' or empty.
        if (!ability || ability === '-') return '-';

        if (RELEVANT_ABILITIES.has(ability)) {
            return t(ability);
        }

        // Default: Hidden
        return '-';
    };

    // ... existing code ...



    let attackResults: any[] = []; // Changed to let to allow reassignment/filtering
    const physDefResults: any[] = [];
    const specDefResults: any[] = [];
    const physDefLineResults: any[] = [];
    const specDefLineResults: any[] = [];
    const offensiveLines: any[] = [];

    // Identify Main Move (First move with BP >= 60)
    let mainMove = baseUserPoke.moves[0];
    for (const m of baseUserPoke.moves) {
        if (!m || m === '(No Move)') continue;
        const tempRes = calc.calculateDamage(baseUserPoke, MetaPokemons[0], m, false, false, { gameType: 'Doubles' });
        if (tempRes.move.bp >= 60) {
            mainMove = m;
            break;
        }
    }

    // Helper: Smart Berry Deduplication Helper
    // Manual KO calculation for cases where kochance() fails
    const calculateManualKO = (hp: number, minDmg: number, maxDmg: number) => {
        if (maxDmg === 0) return '無理';

        const minHits = Math.ceil(hp / maxDmg); // 最大ダメージでの最小ヒット数
        const maxHits = Math.ceil(hp / minDmg); // 最小ダメージでの最大ヒット数

        if (minHits === maxHits) {
            return `確定${minHits}発`;
        } else {
            return `乱数${maxHits}発`;
        }
    };

    const calculateBerryAdjustedKO = (result: any, minDmg: number, maxDmg: number) => {
        let ko: { n: number, chance?: number, text: string } = { n: 0, chance: 0, text: '' };
        if (maxDmg > 0) {
            if (result.kochance) {
                ko = result.kochance();
            }
        }

        // Check for Unnerve / As One (Attacker prevents Defender from eating)
        const attackerAbility = result.attacker.ability || '';
        if (attackerAbility === 'Unnerve' || attackerAbility.startsWith('As One')) {
            return ko;
        }

        const defenderItem = result.defender.item;

        // Berry Config
        let berryRecovery = 0;
        let berryThreshold = 0;
        let berryName = '';

        const sitrus = ['Sitrus Berry', 'オボンのみ'];
        const pinchBerries = [
            'Figy Berry', 'Wiki Berry', 'Mago Berry', 'Aguav Berry', 'Iapapa Berry',
            'フィラのみ', 'ウイのみ', 'マゴのみ', 'バンジのみ', 'イアのみ'
        ];

        if (sitrus.includes(defenderItem)) {
            berryName = 'Sitrus Berry';
            berryRecovery = 1 / 4;
            berryThreshold = 1 / 2;
        } else if (pinchBerries.includes(defenderItem)) {
            berryName = 'Pinch Berry';
            berryRecovery = 1 / 3;
            // Check Gluttony
            const ability = result.defender.ability;
            const hasGluttony = ability === 'Gluttony' || ability === 'くいしんぼう';
            berryThreshold = hasGluttony ? 1 / 2 : 1 / 4;
        }

        if (berryRecovery > 0) {
            const hp = result.defender.stats.hp;
            const recoveryAmount = Math.floor(hp * berryRecovery);
            const thresholdAmount = Math.floor(hp * berryThreshold);

            const simulateHits = (dmg: number) => {
                let currentHP = hp;
                let consumed = false;
                for (let i = 1; i <= 9; i++) { // Cap at 9 hits
                    currentHP -= dmg;
                    if (currentHP <= 0) return { hits: i, consumed };
                    if (!consumed && currentHP <= thresholdAmount) {
                        currentHP += recoveryAmount;
                        consumed = true;
                        if (currentHP > hp) currentHP = hp; // Cap at max HP? Usually berries don't overfill, logic is fine.
                    }
                }
                return { hits: 9, consumed };
            };

            const minSim = simulateHits(minDmg);
            const maxSim = simulateHits(maxDmg);

            let baseText = '';
            if (minSim.hits === maxSim.hits) {
                baseText = `guaranteed ${minSim.hits}HKO`;
            } else {
                baseText = `chance to ${maxSim.hits}HKO`;
            }

            if (minSim.consumed || maxSim.consumed) {
                // Determine label
                const label = berryName === 'Sitrus Berry' ? 'Sitrus Berry' : defenderItem; // Use specific name for 1/3
                // Simple suffix check in translator will handle "after Sitrus Berry recovery" -> "(オボン込)"
                // We need to ensure translator handles others.
                // Or we can just append generic string and let translator handle keys.
                // Existing translator has specific key: "after Sitrus Berry recovery": "(オボン込)"

                if (berryName === 'Sitrus Berry') {
                    baseText += ' after Sitrus Berry recovery';
                } else {
                    // For pinch berries, we might not have a specific sentence key.
                    // Let's rely on "after item recovery" pattern if possible?
                    // Or add specific replacements in translator.ts
                    // logic.ts passes English "after X recovery" usually.
                    baseText += ` after ${defenderItem} recovery`;
                }
            }

            ko.text = baseText;
            ko.n = maxSim.hits;
        }
        return ko;
    };

    // Helper: Smart Deduplication (Shared Logic)
    // Groups by: Move + Species + Damage Outcome
    // Filters: Prefer Non-Tera, Shorter Labels
    const smartDeduplicate = (results: any[]) => {
        const groupedResults = new Map<string, any[]>();
        for (const r of results) {
            // Unique Key: Move | Species | MinDmg | MaxDmg | KillDesc
            const key = `${r['技']}|${r['_meta'].species}|${r['_meta'].minDmg}|${r['_meta'].maxDmg}|${r['確定数']}`;
            if (!groupedResults.has(key)) {
                groupedResults.set(key, []);
            }
            groupedResults.get(key)!.push(r);
        }

        const deduped: any[] = [];
        for (const [key, group] of groupedResults) {
            if (group.length === 1) {
                deduped.push(group[0]);
            } else {
                group.sort((a, b) => {
                    let scoreA = 0;
                    let scoreB = 0;

                    // Penalty for Tera
                    if (a['_meta'].userTera) scoreA += 10;
                    if (b['_meta'].userTera) scoreB += 10;
                    if (a['_meta'].attackerTera) scoreA += 10; // For Defense (Attacker is Opponent)
                    if (b['_meta'].attackerTera) scoreB += 10;
                    if (a['_meta'].defenderTera) scoreA += 10; // For Attack (Defender is Opponent)
                    if (b['_meta'].defenderTera) scoreB += 10;

                    // Secondary: Label Length (Shorter preferred)
                    if (scoreA === scoreB) {
                        const labelA = a['自分特性'] || a['相手特性'] || a['特性'] || a['相手'] || '';
                        const labelB = b['自分特性'] || b['相手特性'] || b['特性'] || b['相手'] || '';

                        // If one label contains '(発動)' and the other doesn't, we can explicitly penalize it.
                        // But length check usually handles it: 'Name (発動)' > 'Name'.
                        const lenA = labelA.length;
                        const lenB = labelB.length;

                        // Explicit penalty for '発動' or 'Active' if damage is same
                        const isActiveA = labelA.includes('(発動)') || labelA.includes('(Active)');
                        const isActiveB = labelB.includes('(発動)') || labelB.includes('(Active)');
                        if (isActiveA && !isActiveB) return 1; // A is worse (Active when Inactive matches)
                        if (!isActiveA && isActiveB) return -1; // B is worse

                        return lenA - lenB;
                    }
                    return scoreA - scoreB;
                });
                deduped.push(group[0]);
            }
        }

        // Clean up _meta - REMOVED: needed for Phase 3 Line Calc
        // We will return the results with _meta included.
        return deduped;
    };

    // =========================================================================
    // MAIN LOOP: Iterate over User Variants (PHASE 1: Basic Calc)
    // =========================================================================
    for (const variant of userVariants) {
        const userPoke = clonePokeConfig(baseUserPoke);
        if (variant.overrides) {
            Object.assign(userPoke, variant.overrides);
            if (variant.overrides.overrides) Object.assign(userPoke.overrides, variant.overrides.overrides);
        }

        // Apply User Stat Ranks (Manual) - Added v2.5
        if (baseUserPoke.ranks) {
            if (!userPoke.boosts) userPoke.boosts = {};
            // Merge Ranks: Manual Base + Variant Boosts (if any)?
            // User requested Manual Ranks. We treat them as base boosts.
            // Existing variant boosts (e.g. from item triggers or whatever) presumably add to it or overwrite?
            // Let's merge: Manual + Variant.
            // But wait, user said "A+2 exposed to Intimidate becomes A+1".
            // Variant logic (handled later/below) usually modifies this.
            // Intimidate logic is specific.
            // Helper: Merge boosts safely
            const r = baseUserPoke.ranks;
            userPoke.boosts.atk = (userPoke.boosts.atk || 0) + (r.atk || 0);
            userPoke.boosts.def = (userPoke.boosts.def || 0) + (r.def || 0);
            userPoke.boosts.spa = (userPoke.boosts.spa || 0) + (r.spa || 0);
            userPoke.boosts.spd = (userPoke.boosts.spd || 0) + (r.spd || 0);
            userPoke.boosts.spe = (userPoke.boosts.spe || 0) + (r.spe || 0);
        }

        let userScenarios = [{ isTera: false, label: '' }];
        if (userPoke.teraType) userScenarios.push({ isTera: true, label: ` (テラ: ${tType(userPoke.teraType || '')})` });

        // Filter Tera
        const settingsTeraMode = settings?.teraVariantMode || 'default';
        if (settingsTeraMode === 'active-only') {
            userScenarios = userScenarios.filter(s => s.isTera);
        } else if (settingsTeraMode === 'inactive-only') {
            userScenarios = userScenarios.filter(s => !s.isTera);
        }

        const variantLabel = variant.label;

        // -------------------------------------------------------------------------
        // 1. Offense (Attack)
        // -------------------------------------------------------------------------
        for (const userScenario of userScenarios) {
            for (const defender of targets) {
                let defenderScenarios = [{ isTera: false, label: '' }];
                if (defender.teraType) defenderScenarios.push({ isTera: true, label: ` (テラ: ${tType(defender.teraType || '')})` });

                if (settingsTeraMode === 'active-only') {
                    defenderScenarios = defenderScenarios.filter(s => s.isTera);
                } else if (settingsTeraMode === 'inactive-only') {
                    defenderScenarios = defenderScenarios.filter(s => !s.isTera);
                }

                for (const defenderScenario of defenderScenarios) {
                    for (const move of userPoke.moves) {
                        if (!move) continue;

                        // Clone defender and map ranks to boosts for calculation
                        const effectiveDefender = clonePokeConfig(defender);

                        // Map defender.ranks to boosts for calculation
                        if (defender.ranks) {
                            if (!effectiveDefender.boosts) effectiveDefender.boosts = {};
                            effectiveDefender.boosts.atk = (effectiveDefender.boosts.atk || 0) + (defender.ranks.atk || 0);
                            effectiveDefender.boosts.def = (effectiveDefender.boosts.def || 0) + (defender.ranks.def || 0);
                            effectiveDefender.boosts.spa = (effectiveDefender.boosts.spa || 0) + (defender.ranks.spa || 0);
                            effectiveDefender.boosts.spd = (effectiveDefender.boosts.spd || 0) + (defender.ranks.spd || 0);
                            effectiveDefender.boosts.spe = (effectiveDefender.boosts.spe || 0) + (defender.ranks.spe || 0);
                        }

                        // Field Setup
                        const fieldArgs: any = { ...baseFieldArgs, gameType: 'Doubles' };

                        // Apply Global Field State (v2.4)
                        if (globalField) {
                            // 1. Global Ruins
                            if (globalField.global.isSwordOfRuin) fieldArgs.isSwordOfRuin = true;
                            if (globalField.global.isBeadsOfRuin) fieldArgs.isBeadsOfRuin = true;
                            if (globalField.global.isTabletsOfRuin) fieldArgs.isTabletsOfRuin = true;
                            if (globalField.global.isVesselOfRuin) fieldArgs.isVesselOfRuin = true;

                            // 1b. Auras
                            if (globalField.global.isFairyAura) fieldArgs.isFairyAura = true;
                            if (globalField.global.isDarkAura) fieldArgs.isDarkAura = true;
                            if (globalField.global.isAuraBreak) fieldArgs.isAuraBreak = true;

                            // 2. Side Logic (Context: User is Attacker, Opponent is Defender)
                            // User Side -> Attacker Side
                            fieldArgs.attackerSide = {
                                isHelpingHand: globalField.userSide.isHelpingHand,
                                isReflect: globalField.userSide.isReflect,
                                isLightScreen: globalField.userSide.isLightScreen,
                                isFriendGuard: globalField.userSide.isFriendGuard
                            };

                            // Opponent Side -> Defender Side
                            fieldArgs.defenderSide = {
                                isReflect: globalField.opponentSide.isReflect,
                                isLightScreen: globalField.opponentSide.isLightScreen,
                                isFriendGuard: globalField.opponentSide.isFriendGuard
                            };

                            // 3. Weather & Terrain (Priority: Manual > Variant)
                            if (globalField.weather && globalField.weather !== 'None') fieldArgs.weather = globalField.weather;
                            if (globalField.terrain && globalField.terrain !== 'None') fieldArgs.terrain = globalField.terrain;
                        }

                        if (defender.forcedField) {
                            if (!fieldArgs.weather && defender.forcedField.weather) fieldArgs.weather = defender.forcedField.weather;
                            // Note: Attack context usually cares about terrain for damage mods (e.g. Psyspam)
                            if (!fieldArgs.terrain && defender.forcedField.terrain) fieldArgs.terrain = defender.forcedField.terrain;
                        } else if (!fieldArgs.terrain && defender.species === 'Rillaboom' && !defender.extraLabel) {
                            fieldArgs.terrain = 'Grassy';
                        }



                        // User Field Setters (Orichalcum Pulse, Hadron Engine, Surges, etc.)
                        // Now handled via variant.forcedField
                        if (variant.forcedField) {
                            if (!fieldArgs.weather && variant.forcedField.weather) fieldArgs.weather = variant.forcedField.weather;
                            if (!fieldArgs.terrain && variant.forcedField.terrain) fieldArgs.terrain = variant.forcedField.terrain;
                        }

                        // INTIMIDATE LOGIC
                        let effectiveUser = userPoke;
                        const isIntimidateActive = (defender.forcedField && defender.forcedField.isDefenderIntimidated) ||
                            (defender.extraLabel && defender.extraLabel.includes('Intimidate') && !defender.extraLabel.includes('No Intimidate'));

                        let intimidateEffective = false;
                        if (isIntimidateActive) {
                            effectiveUser = clonePokeConfig(userPoke);
                            if (!effectiveUser.boosts) effectiveUser.boosts = {};
                            const userAbility = effectiveUser.ability;
                            const userItem = effectiveUser.item;
                            if (userAbility === 'Defiant') { effectiveUser.boosts.atk = (effectiveUser.boosts.atk || 0) + 1; intimidateEffective = true; }
                            else if (userAbility === 'Competitive') { effectiveUser.boosts.spa = (effectiveUser.boosts.spa || 0) + 2; intimidateEffective = true; }
                            else if (userAbility === 'Clear Body' || userItem === 'Clear Amulet' || userAbility === 'Full Metal Body') { }
                            else if (userAbility === 'Hyper Cutter') { }
                            else { effectiveUser.boosts.atk = (effectiveUser.boosts.atk || 0) - 1; intimidateEffective = true; }
                        }
                        // Defer final intimidateEffective check to after move category is known (see below)

                        // PROTOSYNTHESIS / QUARK DRIVE LOGIC
                        // 1. Determine Highest Stat (Attacker)
                        const getHighestStat = (stats: any, nature: string, evs: any, ability: string): 'atk' | 'def' | 'spa' | 'spd' | 'spe' => {
                            const getMult = (n: string, s: string) => {
                                const plus: any = { 'Adamant': 'atk', 'Modest': 'spa', 'Jolly': 'spe', 'Timid': 'spe', 'Bold': 'def', 'Impish': 'def', 'Calm': 'spd', 'Careful': 'spd' };
                                const minus: any = { 'Modest': 'atk', 'Timid': 'atk', 'Adamant': 'spa', 'Jolly': 'spa' };
                                if (plus[n] === s) return 1.1;
                                if (minus[n] === s) return 0.9;
                                return 1.0;
                            };
                            const calcS = (base: number, ev: number, s: string) => Math.floor((Math.floor((base * 2 + 31 + Math.floor(ev / 4)) * 50 / 100) + 5) * getMult(nature, s));

                            // Note: We use the baseStats captured in closure `baseStats` or fetch dynamically if needed.
                            // But `userPoke` has no stats yet, only config. Need to calc for `userPoke`.
                            // `calcStat` function in scope is for current User Config.
                            const sAtk = calcStat('atk', evs.atk, 31, getMult(nature, 'atk'));
                            const sDef = calcStat('def', evs.def, 31, getMult(nature, 'def'));
                            const sSpA = calcStat('spa', evs.spa, 31, getMult(nature, 'spa'));
                            const sSpD = calcStat('spd', evs.spd, 31, getMult(nature, 'spd'));
                            const sSpe = calcStat('spe', evs.spe, 31, getMult(nature, 'spe'));

                            // Tiebreaker: Atk > Def > SpA > SpD > Spe
                            if (sAtk >= sDef && sAtk >= sSpA && sAtk >= sSpD && sAtk >= sSpe) return 'atk';
                            if (sDef >= sSpA && sDef >= sSpD && sDef >= sSpe) return 'def';
                            if (sSpA >= sSpD && sSpA >= sSpe) return 'spa';
                            if (sSpD >= sSpe) return 'spd';
                            return 'spe';
                        };

                        const checkParadox = (poke: any, field: any) => {
                            const normalize = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                            const ability = normalize(poke.ability);
                            const item = normalize(poke.item);

                            // Check explicit override
                            let explicitActive = poke.overrides?.abilityOn === true;
                            let active = explicitActive;

                            if (ability === 'protosynthesis') {
                                if (item === 'boosterenergy' || field.weather === 'Sun' || field.weather === 'Harsh Sunshine') active = true;
                            } else if (ability === 'quarkdrive') {
                                if (item === 'boosterenergy' || field.terrain === 'Electric') active = true;
                            }

                            if (active) {
                                // Inject override
                                const stat = getHighestStat(null, poke.nature, poke.evs, poke.ability);
                                if (!poke.overrides) poke.overrides = {};
                                poke.overrides.abilityOn = true;
                                poke.overrides.boostedStat = stat;
                            }
                        };

                        // Apply to User
                        if (effectiveUser === userPoke) {
                            effectiveUser = clonePokeConfig(userPoke);
                        }
                        checkParadox(effectiveUser, fieldArgs);

                        // Apply to Defender (for correct Booster Energy calculation)
                        checkParadox(effectiveDefender, fieldArgs);

                        // STELLAR TERA OFFENSE FIX
                        // Library doesn't support Stellar boosts. We assume Base Type for defense/STAB (isTera=false)
                        // and manually boost BP.
                        let isTeraCalc = userScenario.isTera;
                        let customMoveName = move;
                        let fieldOptions = { ...fieldArgs }; // clone

                        if (userScenario.isTera && effectiveUser.teraType === 'Stellar') {
                            isTeraCalc = false; // Treat as non-Tera for Type Matchups

                            // Determine Boost
                            // We need to know if the move is STAB or not relative to ORIGINAL types.
                            // We can use a dummy calculation to check 'STAB' flag? Or check types manually.
                            // calculate() result has .move.stab?
                            // Let's do a lightweight check using the dummyPoke we created earlier or similar.
                            // Or just calculate with isTera=false (Base) and see if result.move.stab is true?
                            // But calculating twice is expensive.

                            // Optimization: Check types from `dummyPoke` (created at line 141)
                            // We need types of the generic species.
                            const baseTypes = (dummyPoke as any).types || (dummyPoke.species as any).types;
                            // move data? We have move name.
                            // We can fetch move data using Calc lib
                            const tempMove = new calcLib.Move(calcLib.Generations.get(gen), move);
                            const isStab = baseTypes.includes(tempMove.type);

                            // Apply Multiplier to Base Power
                            // If STAB: Base 1.5 -> Stellar 2.0. Factor = 2.0 / 1.5 = 1.3333
                            // If Non-STAB: Base 1.0 -> Stellar 1.2. Factor = 1.2
                            // Note: Adaptability would complicate this. Avoiding edge cases for now.
                            const multiplier = isStab ? (2.0 / 1.5) : 1.2;

                            // We can't easily change BP of a string move.
                            // We rely on `calculator.ts` creating a new Move().
                            // We can pass an override via fieldArgs? No.
                            // We can modify the `move` argument? It's a string in this loop.
                            // `calculateDamage` takes `moveName: string`.
                            // If we want to change BP, we need to change how `calculateDamage` works or pass an object.
                            // `DamageCalculator` wrapper currently takes string.
                            // ...

                            // Alternative: Use `effectiveUser.overrides` to boost damage?
                            // `user.overrides.ate`? No.

                            // Let's modify `DamageCalculator.ts` (wrapper) to accept Move Options?
                            // Too invasive right now.

                            // HACK: Use `Helping Hand` field arg as a proxy for generic boost?
                            // No, HH is 1.5x.

                            // CORRECT APPROACH: Update `calculateDamage` in `calculator.ts` to accept `moveOverride`?
                            // OR: Just apply the boost manually to the resulting damage range?
                            // Range is [min, max].
                            // We can multiply [min, max] by multiplier.
                            // The only issue is rounding logic inside the damage formula (which happens at multiple steps).
                            // But for a rough approximation (and since this is the only way without deep refactor),
                            // POST-CALC SCALING is 99% accurate for simple multipliers.
                            // Let's use `isTeraCalc = false` and then scale the output.
                        }


                        // Terapagos Form Change Logic
                        let currentStats = baseStats;
                        if (userScenario.isTera && effectiveUser.teraType === 'Stellar' && (effectiveUser.species.includes('Terapagos'))) {
                            effectiveUser.species = 'Terapagos-Stellar';
                            effectiveUser.ability = 'Teraform Zero';
                            currentStats = { hp: 160, atk: 105, def: 110, spa: 130, spd: 110, spe: 85 };
                        }

                        // Pre-compute move data for Z-move & Dynamax
                        const tempMoveData = (() => { try { return new calcLib.Move(calcLib.Generations.get(gen), customMoveName); } catch { return null; } })();
                        const baseBP = tempMoveData?.bp || 0;
                        const moveType = tempMoveData?.type || '';
                        const isDynamaxed = settings?.isDynamaxed ?? false;

                        // Skip status moves when Dynamaxed (they become Max Guard, no damage)
                        if (isDynamaxed && tempMoveData?.category === 'Status') continue;

                        // Get Max Move / G-Max Move name and BP for Dynamax
                        const isGigantamax = settings?.isGigantamax ?? false;
                        let actualMoveName = customMoveName;
                        let dynamaxExtraOptions: { bpOverride?: number; isDynamaxed?: boolean } | undefined;
                        if (isDynamaxed && baseBP > 0) {
                            const maxMoveInfo = DamageCalculator.getMaxMoveName(customMoveName);
                            if (maxMoveInfo) {
                                // G-Max: override move name if species can Gigantamax and type matches
                                const gMaxName = isGigantamax
                                    ? DamageCalculator.getGMaxMoveName(effectiveUser.species, moveType)
                                    : null;
                                actualMoveName = gMaxName ?? maxMoveInfo.name;
                                dynamaxExtraOptions = { bpOverride: maxMoveInfo.bp, isDynamaxed: true };
                            }
                        }

                        // Calculate Damage
                        const result = calc.calculateDamage(
                            effectiveUser, effectiveDefender, actualMoveName,
                            isTeraCalc, defenderScenario.isTera,
                            fieldOptions, dynamaxExtraOptions
                        );

                        // STELLAR POST-CALC
                        if (userScenario.isTera && effectiveUser.teraType === 'Stellar') {
                            const baseTypes = (dummyPoke as any).types || (dummyPoke.species as any).types;
                            const tempMove = result.move; // use result's move (has type)
                            const isStab = baseTypes.includes(tempMove.type);
                            const multiplier = isStab ? (2.0 / 1.5) : 1.2;

                            // Apply to range
                            // result.range() returns a new array, we can't modify it in place effectively to change `result`.
                            // But we use `minDmg` / `maxDmg` variables below.
                            // We just need to scale those.
                            // Wait, result object is used for kochance too.
                            // Kochance depends on damage.

                            // If we assume the library result is "Base Damage", we scale it.
                            const originalRange = result.range();

                            // We need to override the behavior of `range` and `kochance`?
                            // Too hard.
                            // Just scale the local variables `minDmg` and `maxDmg`.
                            // And `kochance`... we might need to re-estimate or ignore.
                            // Or, we can blindly trust the user understands it's an estimate?
                            // Actually, let's just scale min/max/dmg.
                        }

                        let range = result.range();

                        if (userScenario.isTera && effectiveUser.teraType === 'Stellar') {
                            const baseTypes = (dummyPoke as any).types || (dummyPoke.species as any).types;
                            // Note: Accessing internal types from dummyPoke might be flaky if form changed.
                            // But good enough.
                            const tempMove = result.move;
                            const isStab = baseTypes.includes(tempMove.type);
                            const multiplier = isStab ? (5325 / 4096) : (4915 / 4096);
                            // 2.0/1.5 ~= 1.333 (~5461/4096?).
                            // SV uses 4096-based chain.
                            // Stellar (STAB): 8192/4096 (2.0) vs 6144/4096 (1.5). 2.0/1.5 = 1.3333.
                            // Let's use simple float mult for now: 1.2 and 1.3333
                            // Math.round? Pokemon truncates usually.

                            range = range.map(d => Math.floor(d * multiplier)) as [number, number];

                            // Update result.damage for correct KO chance calculation
                            // We cast to any to allow mutation since result.damage isn't strictly readonly but treating it as such in types
                            if (typeof result.damage === 'number') {
                                (result as any).damage = Math.floor(result.damage * multiplier);
                            } else if (Array.isArray(result.damage)) {
                                (result as any).damage = result.damage.map((d: any) => {
                                    if (Array.isArray(d)) {
                                        return d.map((v: number) => Math.floor(v * multiplier));
                                    }
                                    return Math.floor(d * multiplier);
                                });
                            }
                        }

                        const minDmg = range[0];
                        const maxDmg = range[1];
                        const defMaxHP = result.defender.stats.hp;
                        const percentage = Math.floor((minDmg / defMaxHP) * 100);
                        const maxPercentage = Math.floor((maxDmg / defMaxHP) * 100);
                        const dmgStr = `${minDmg} ~ ${maxDmg}`;

                        const ko = calculateBerryAdjustedKO(result, minDmg, maxDmg);

                        let killDesc = '';
                        if (ko.n) {
                            if (ko.text) killDesc = translateText(ko.text);
                            else {

                                const pct = Math.floor((ko.chance || 0) * 100);
                                if (pct >= 100) killDesc = `確定${ko.n}発`;
                                else killDesc = `乱数${ko.n}発 (${pct}%)`;
                            }
                        } else {
                            // Fallback: use manual calculation when kochance() fails
                            killDesc = calculateManualKO(defMaxHP, minDmg, maxDmg);
                        }

                        // Detect Spread Override for Display
                        let moveNameDisplay = (isDynamaxed && dynamaxExtraOptions) ? `${t(move)} (ダイマ)` : t(move);
                        const isSpreadOverride = (globalField?.global?.isSpreadDamage === false);
                        // Check if move was actually a spread move
                        if (isSpreadOverride && ['allAdjacent', 'allAdjacentFoes'].includes(result.move.target || '')) {
                            moveNameDisplay += ' (単体)';
                        }

                        const cat = result.move.category;
                        // Special moves are unaffected by Intimidate's Atk drop (only Competitive's SpA+2 matters)
                        if (cat === 'Special' && intimidateEffective && effectiveUser.ability !== 'Competitive') {
                            intimidateEffective = false;
                        }
                        // Use effectiveUser.boosts to determine stage
                        const statKey = cat === 'Physical' ? 'atk' : 'spa';
                        const stage = effectiveUser.boosts ? (effectiveUser.boosts[statKey] || 0) : 0;

                        // Recalculate Base Stat (Pre-Stage) to ensure consistency
                        // We use the helper calcStat defined in scope which uses current variants
                        // Note: userStatValue from result.attacker.stats might already be modified if Intimidate applied? (It seemed so: 136)
                        // So we explicitly calculate the "Sheet Stat".
                        const nature = result.attacker.nature;
                        const natureRef: { [key: string]: string } = { 'Adamant': 'atk', 'Bravery': 'atk', 'Lonely': 'atk', 'Naughty': 'atk', 'Bold': 'def', 'Relaxed': 'def', 'Impish': 'def', 'Lax': 'def', 'Modest': 'spa', 'Mild': 'spa', 'Quiet': 'spa', 'Rash': 'spa', 'Calm': 'spd', 'Gentle': 'spd', 'Sassy': 'spd', 'Careful': 'spd', 'Timid': 'spe', 'Hasty': 'spe', 'Jolly': 'spe', 'Naive': 'spe' };
                        const natureAnti: { [key: string]: string } = { 'Modest': 'atk', 'Timid': 'atk', 'Calm': 'atk', 'Bold': 'atk', 'Adamant': 'spa', 'Impish': 'spa', 'Jolly': 'spa', 'Careful': 'spa' };

                        let statArrow = '';
                        if (natureRef[nature] === statKey) statArrow = '↑';
                        else if (natureAnti[nature] === statKey) statArrow = '↓';

                        // Calculate Raw Stat using CURRENT stats (Stellar or Base)
                        // This ensures display reflects Form Change (e.g. Terapagos-Stellar)
                        const baseVal = currentStats[statKey];
                        const rawStat = calcRealStatWithBase(baseVal, userPoke.evs[statKey], 31,
                            natureRef[nature] === statKey ? 1.1 : (natureAnti[nature] === statKey ? 0.9 : 1.0)
                        );

                        const statPrefix = statKey === 'atk' ? 'A' : 'C';
                        let userStat = `${statPrefix}${rawStat}${statArrow}`;
                        if (stage !== 0) {
                            const sign = stage > 0 ? '+' : '';
                            userStat = `${statPrefix}${rawStat}${statArrow} (${sign}${stage})`;
                        }

                        let cleanName = t(defender.species);
                        let abilityLabel = '-';
                        if (defender.extraLabel) {
                            const match = defender.extraLabel.match(/\(([^)]+)\)/);
                            if (match) abilityLabel = match[1];
                        }

                        // Use getDisplayAbility for consistent display
                        // Note: variantLabel is used for User Variants. 
                        // defender.extraLabel is used for Opponent Variants.
                        const userAbilityDisplay = getDisplayAbility(effectiveUser.ability || '-', variantLabel, effectiveUser.item, fieldArgs.weather, fieldArgs.terrain);
                        const oppAbilityDisplay = getDisplayAbility(defender.ability || '-', defender.extraLabel || '', defender.item, fieldArgs.weather, fieldArgs.terrain);

                        // Stat label mapping for Booster Energy display
                        const statToBoostLabel: Record<string, string> = { atk: 'A', def: 'B', spa: 'C', spd: 'D', spe: 'S' };

                        // Helper to build comprehensive Field State string
                        const getFieldState = (args: any, isIntimidate?: boolean) => {
                            const parts = [];
                            if (args.weather && args.weather !== 'None') parts.push(t(args.weather));
                            if (args.terrain && args.terrain !== 'None') {
                                if (args.terrain === 'Electric') parts.push('エレキ');
                                else if (args.terrain === 'Psychic') parts.push('サイコ');
                                else parts.push(t(args.terrain));
                            }

                            // Global Ruins
                            if (args.isSwordOfRuin) parts.push('つるぎ');
                            if (args.isBeadsOfRuin) parts.push('たま');
                            if (args.isTabletsOfRuin) parts.push('おふだ');
                            if (args.isVesselOfRuin) parts.push('うつわ');

                            // Defender Side (Screens/Guard) - Reducing Damage
                            const def = args.defenderSide || {};
                            if (def.isReflect) parts.push('リフレク');
                            if (def.isLightScreen) parts.push('光の壁');
                            if (def.isFriendGuard) parts.push('フレガ');
                            if (def.isAuroraVeil) parts.push('ベール');

                            // Attacker Side (Helping Hand) - Boosting Damage
                            const att = args.attackerSide || {};
                            if (att.isHelpingHand) parts.push('手助け');

                            // Intimidate
                            if (isIntimidate) parts.push('いかく');

                            // Booster Energy / Protosynthesis / Quark Drive (only calculation-relevant boosts)
                            const relevantAtkStat = cat === 'Physical' ? 'atk' : 'spa';
                            const relevantDefStat = cat === 'Physical' ? 'def' : 'spd';
                            const userBoost = effectiveUser.overrides?.boostedStat;
                            if (userBoost === relevantAtkStat) {
                                parts.push(`${statToBoostLabel[userBoost]}ブースト`);
                            }
                            const defBoost = effectiveDefender.overrides?.boostedStat;
                            if (defBoost === relevantDefStat) {
                                parts.push(`相手${statToBoostLabel[defBoost]}ブースト`);
                            }

                            // Damage-affecting abilities (active triggers only)
                            const abilityLabels = getActiveAbilityLabels({
                                atkAbility: result.attacker.ability,
                                defAbility: result.defender.ability,
                                move: result.move,
                                attackerTypes: (result.attacker.types as unknown as string[]) || [],
                                attackerStatus: result.attacker.status || undefined,
                                attackerAbilityOn: !!result.attacker.abilityOn,
                                isAttackerOpponent: false,
                            });
                            parts.push(...abilityLabels);

                            return parts.length > 0 ? parts.join(', ') : '-';
                        };

                        const fieldState = getFieldState(fieldArgs, intimidateEffective);

                        const teraLabel = defenderScenario.isTera ? (tType(defender.teraType || '') || 'Terastal') : '-';

                        const typeLabel = getChampionsTypeLabel(result);
                        const damageDisplay = (percentage === maxPercentage
                            ? (minDmg === maxDmg ? `${percentage}%（${minDmg}）` : `${percentage}%（${minDmg}～${maxDmg}）`)
                            : `${percentage}%～${maxPercentage}%（${minDmg}～${maxDmg}）`) + typeLabel;

                        attackResults.push({
                            '状況': `${userScenario.label}${variantLabel}`,
                            '自分実数値': userStat,
                            '自分特性': userAbilityDisplay,
                            '自分テラスタル': formatVal(userScenario.label.replace(' (テラ: ', '').replace(')', '')),
                            '自分持ち物': t(effectiveUser.item || '-'),
                            '技': moveNameDisplay,
                            '相手': cleanName,
                            '相手特性': oppAbilityDisplay,
                            '相手テラスタル': teraLabel,
                            '相手持ち物': t(defender.item),
                            '相手HP': defMaxHP,
                            '相手防御実数': (() => {
                                const defenderBaseStats = getSpeciesBaseStats(defender.species);

                                const statKey = cat === 'Physical' ? 'def' : 'spd';
                                const baseStatValue = defenderBaseStats[statKey];

                                // Calculate nature multiplier
                                const defenderNature = defender.nature || 'Serious';
                                const natureRef: { [key: string]: string } = { 'Adamant': 'atk', 'Bravery': 'atk', 'Lonely': 'atk', 'Naughty': 'atk', 'Bold': 'def', 'Relaxed': 'def', 'Impish': 'def', 'Lax': 'def', 'Modest': 'spa', 'Mild': 'spa', 'Quiet': 'spa', 'Rash': 'spa', 'Calm': 'spd', 'Gentle': 'spd', 'Sassy': 'spd', 'Careful': 'spd', 'Timid': 'spe', 'Hasty': 'spe', 'Jolly': 'spe', 'Naive': 'spe' };
                                const natureAnti: { [key: string]: string } = { 'Modest': 'atk', 'Timid': 'atk', 'Calm': 'atk', 'Bold': 'atk', 'Adamant': 'spa', 'Impish': 'spa', 'Jolly': 'spa', 'Careful': 'spa' };
                                const natureMult = natureRef[defenderNature] === statKey ? 1.1 : (natureAnti[defenderNature] === statKey ? 0.9 : 1.0);

                                // Calculate actual stat value (before rank modification)
                                const ev = defender.evs?.[statKey] || 0;
                                const iv = defender.ivs?.[statKey] || 31;
                                const statValue = calcRealStatWithBase(baseStatValue, ev, iv, natureMult, false);

                                const rankValue = cat === 'Physical' ? (defender.ranks?.def || 0) : (defender.ranks?.spd || 0);
                                return rankValue !== 0 ? `${statValue}(${rankValue > 0 ? '+' : ''}${rankValue})` : statValue;
                            })(),
                            'ダメージ': damageDisplay,
                            '確定数': killDesc,
                            '特性': formatVal(fieldState),
                            '備考': defender.remarks || '',
                            // Hidden Metadata
                            // Hidden Metadata for Deduplication & Reconstruction
                            '_meta': {
                                minDmg, maxDmg,
                                species: defender.species,
                                userTera: userScenario.isTera,
                                defenderTera: defenderScenario.isTera,
                                formattedName: `${cleanName}${abilityLabel}`,
                                // Context preservation for Line Calc
                                context: {
                                    userPoke, defender, move,
                                    userScenario, defenderScenario,
                                    fieldArgs, isIntimidate: isIntimidateActive
                                }
                            }
                        });

                        // Z-move additional calculation
                        // When attacker holds matching Z-crystal and is not Dynamaxed, also compute Z-move damage
                        if (!isDynamaxed) {
                            const zCrystalType = DamageCalculator.getZCrystalType(effectiveUser.item || '');
                            if (zCrystalType && baseBP > 0 && moveType === zCrystalType) {
                                const zBP = DamageCalculator.getZMovePower(baseBP);
                                const zResult = calc.calculateDamage(
                                    effectiveUser, effectiveDefender, customMoveName,
                                    isTeraCalc, defenderScenario.isTera,
                                    fieldOptions, { bpOverride: zBP }
                                );
                                let zRange = zResult.range();
                                // Apply Stellar scaling if needed
                                if (userScenario.isTera && effectiveUser.teraType === 'Stellar') {
                                    const baseTypes = (dummyPoke as any).types || (dummyPoke.species as any).types;
                                    const isStab = baseTypes.includes(zResult.move.type);
                                    const mult = isStab ? (5325 / 4096) : (4915 / 4096);
                                    zRange = zRange.map((d: number) => Math.floor(d * mult)) as [number, number];
                                }
                                const zMin = zRange[0], zMax = zRange[1];
                                const zDefHP = zResult.defender.stats.hp;
                                const zPct = Math.floor((zMin / zDefHP) * 100);
                                const zMaxPct = Math.floor((zMax / zDefHP) * 100);
                                const zKo = calculateBerryAdjustedKO(zResult, zMin, zMax);
                                let zKillDesc = '';
                                if (zKo.n) {
                                    if (zKo.text) zKillDesc = translateText(zKo.text);
                                    else {
                                        const pct = Math.floor((zKo.chance || 0) * 100);
                                        zKillDesc = pct >= 100 ? `確定${zKo.n}発` : `乱数${zKo.n}発 (${pct}%)`;
                                    }
                                } else {
                                    zKillDesc = calculateManualKO(zDefHP, zMin, zMax);
                                }
                                const zTypeLabel = getChampionsTypeLabel(zResult);
                                const zDmgDisplay = (zPct === zMaxPct
                                    ? (zMin === zMax ? `${zPct}%（${zMin}）` : `${zPct}%（${zMin}～${zMax}）`)
                                    : `${zPct}%～${zMaxPct}%（${zMin}～${zMax}）`) + zTypeLabel;

                                attackResults.push({
                                    '状況': `${userScenario.label}${variantLabel}`,
                                    '自分実数値': userStat,
                                    '自分特性': userAbilityDisplay,
                                    '自分テラスタル': formatVal(userScenario.label.replace(' (テラ: ', '').replace(')', '')),
                                    '自分持ち物': t(effectiveUser.item || '-'),
                                    '技': `${t(move)} (Z技)`,
                                    '相手': cleanName,
                                    '相手特性': oppAbilityDisplay,
                                    '相手テラスタル': teraLabel,
                                    '相手持ち物': t(defender.item),
                                    '相手HP': zDefHP,
                                    '相手防御実数': (() => {
                                        const sk = zResult.move.category === 'Physical' ? 'def' : 'spd';
                                        const dBS = getSpeciesBaseStats(defender.species);
                                        const dN = defender.nature || 'Serious';
                                        const nPlus: Record<string, string> = { 'Bold': 'def', 'Relaxed': 'def', 'Impish': 'def', 'Lax': 'def', 'Calm': 'spd', 'Gentle': 'spd', 'Sassy': 'spd', 'Careful': 'spd' };
                                        const nMinus: Record<string, string> = { 'Modest': 'atk', 'Timid': 'atk', 'Calm': 'atk', 'Bold': 'atk', 'Adamant': 'spa', 'Impish': 'spa', 'Jolly': 'spa', 'Careful': 'spa' };
                                        const nM = nPlus[dN] === sk ? 1.1 : (nMinus[dN] === sk ? 0.9 : 1.0);
                                        const sv = calcRealStatWithBase(dBS[sk], defender.evs?.[sk] || 0, defender.ivs?.[sk] || 31, nM, false);
                                        const rv = sk === 'def' ? (defender.ranks?.def || 0) : (defender.ranks?.spd || 0);
                                        return rv !== 0 ? `${sv}(${rv > 0 ? '+' : ''}${rv})` : sv;
                                    })(),
                                    'ダメージ': zDmgDisplay,
                                    '確定数': zKillDesc,
                                    '特性': formatVal(fieldState),
                                    '備考': defender.remarks || '',
                                    '_meta': {
                                        minDmg: zMin, maxDmg: zMax,
                                        species: defender.species,
                                        userTera: userScenario.isTera,
                                        defenderTera: defenderScenario.isTera,
                                        formattedName: `${cleanName}${abilityLabel}`,
                                        context: { userPoke, defender, move: customMoveName, userScenario, defenderScenario, fieldArgs, isIntimidate: isIntimidateActive }
                                    }
                                });
                            }
                        }
                    }
                }
            }
        }

        // -------------------------------------------------------------------------
        // 2. Defense (Receive Damage)
        // -------------------------------------------------------------------------
        for (const userScenario of userScenarios) {
            for (const attacker of targets) {
                for (const move of attacker.moves) {
                    if (!move) continue;
                    const attackerScenarios = [{ isTera: false, label: '' }];
                    if (attacker.teraType) attackerScenarios.push({ isTera: true, label: ` (テラ: ${tType(attacker.teraType || '')})` });

                    for (const attackerScenario of attackerScenarios) {
                        // Clone attacker to apply ranks and boosts
                        let effectiveAttackerBase = clonePokeConfig(attacker); // We clone base first

                        // Map attacker.ranks to boosts for calculation
                        if (attacker.ranks) {
                            if (!effectiveAttackerBase.boosts) effectiveAttackerBase.boosts = {};
                            effectiveAttackerBase.boosts.atk = (effectiveAttackerBase.boosts.atk || 0) + (attacker.ranks.atk || 0);
                            effectiveAttackerBase.boosts.def = (effectiveAttackerBase.boosts.def || 0) + (attacker.ranks.def || 0);
                            effectiveAttackerBase.boosts.spa = (effectiveAttackerBase.boosts.spa || 0) + (attacker.ranks.spa || 0);
                            effectiveAttackerBase.boosts.spd = (effectiveAttackerBase.boosts.spd || 0) + (attacker.ranks.spd || 0);
                            effectiveAttackerBase.boosts.spe = (effectiveAttackerBase.boosts.spe || 0) + (attacker.ranks.spe || 0);
                        }

                        // Field Setup
                        const fieldArgs: any = { ...baseFieldArgs, gameType: 'Doubles' };

                        // Apply Global Field State (v2.4) - Defense Context
                        if (globalField) {
                            // 1. Global Ruins
                            if (globalField.global.isSwordOfRuin) fieldArgs.isSwordOfRuin = true;
                            if (globalField.global.isBeadsOfRuin) fieldArgs.isBeadsOfRuin = true;
                            if (globalField.global.isTabletsOfRuin) fieldArgs.isTabletsOfRuin = true;
                            if (globalField.global.isVesselOfRuin) fieldArgs.isVesselOfRuin = true;

                            // 1b. Auras
                            if (globalField.global.isFairyAura) fieldArgs.isFairyAura = true;
                            if (globalField.global.isDarkAura) fieldArgs.isDarkAura = true;
                            if (globalField.global.isAuraBreak) fieldArgs.isAuraBreak = true;

                            // 2. Side Logic (Context: Opponent is Attacker, User is Defender)
                            // User Side -> Defender Side
                            fieldArgs.defenderSide = {
                                isReflect: globalField.userSide.isReflect,
                                isLightScreen: globalField.userSide.isLightScreen,
                                isFriendGuard: globalField.userSide.isFriendGuard
                                // User HH doesn't help defense
                            };

                            // Opponent Side -> Attacker Side
                            fieldArgs.attackerSide = {
                                isReflect: globalField.opponentSide.isReflect,
                                isLightScreen: globalField.opponentSide.isLightScreen,
                                isFriendGuard: globalField.opponentSide.isFriendGuard
                                // Helping Hand from Opponent? Not tracked.
                            };

                            // 3. Weather & Terrain (Priority: Manual > Variant)
                            if (globalField.weather && globalField.weather !== 'None') fieldArgs.weather = globalField.weather;
                            if (globalField.terrain && globalField.terrain !== 'None') fieldArgs.terrain = globalField.terrain;
                        }

                        if (attacker.forcedField) {
                            if (!fieldArgs.weather && attacker.forcedField.weather) fieldArgs.weather = attacker.forcedField.weather;
                            if (!fieldArgs.terrain && attacker.forcedField.terrain) fieldArgs.terrain = attacker.forcedField.terrain;
                        } else if (!fieldArgs.terrain && attacker.species === 'Rillaboom' && !attacker.extraLabel) {
                            fieldArgs.terrain = 'Grassy';
                        }

                        // 自分側 ability variant の天候・フィールド (Drought/Grassy Surge/Orichalcum Pulse 等)
                        // オフェンス側 (L663-666) と揃える。防御側にも影響するため必須。
                        if (variant.forcedField) {
                            if (!fieldArgs.weather && variant.forcedField.weather) fieldArgs.weather = variant.forcedField.weather;
                            if (!fieldArgs.terrain && variant.forcedField.terrain) fieldArgs.terrain = variant.forcedField.terrain;
                        }

                        let effectiveAttacker: any = effectiveAttackerBase; // Changed from attacker to effectiveAttackerBase
                        // Use variant-specific Intimidate flag
                        const isIntimidateActive = variant.forcedField?.isDefenderIntimidated || false;
                        let intimidateEffective = false;
                        if (isIntimidateActive) {
                            const atkAbility = effectiveAttackerBase.ability;
                            const atkItem = effectiveAttackerBase.item;
                            if (atkAbility === 'Clear Body' || atkAbility === 'Full Metal Body' || atkAbility === 'Hyper Cutter' || atkItem === 'Clear Amulet') {
                                // Intimidate negated
                            } else {
                                effectiveAttacker = clonePokeConfig(effectiveAttackerBase); // Clone base (with ranks)
                                if (!effectiveAttacker.boosts) effectiveAttacker.boosts = {};
                                if (atkAbility === 'Defiant') {
                                    effectiveAttacker.boosts.atk = (effectiveAttacker.boosts.atk || 0) + 1;
                                } else if (atkAbility === 'Competitive') {
                                    effectiveAttacker.boosts.spa = (effectiveAttacker.boosts.spa || 0) + 2;
                                } else {
                                    effectiveAttacker.boosts.atk = (effectiveAttacker.boosts.atk || 0) - 1;
                                }
                                intimidateEffective = true;
                            }
                        }

                        // PROTOSYNTHESIS / QUARK DRIVE for opponent attacker
                        {
                            const normalize = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                            const atkAbility = normalize(effectiveAttacker.ability);
                            const atkItem = normalize(effectiveAttacker.item);
                            let paradoxActive = effectiveAttacker.overrides?.abilityOn === true;

                            if (atkAbility === 'protosynthesis') {
                                if (atkItem === 'boosterenergy' || fieldArgs.weather === 'Sun' || fieldArgs.weather === 'Harsh Sunshine') paradoxActive = true;
                            } else if (atkAbility === 'quarkdrive') {
                                if (atkItem === 'boosterenergy' || fieldArgs.terrain === 'Electric') paradoxActive = true;
                            }

                            if (paradoxActive) {
                                if (effectiveAttacker === effectiveAttackerBase) {
                                    effectiveAttacker = clonePokeConfig(effectiveAttackerBase);
                                }
                                // Determine highest stat
                                const getMult = (n: string, s: string) => {
                                    const plus: any = { 'Adamant': 'atk', 'Modest': 'spa', 'Jolly': 'spe', 'Timid': 'spe', 'Bold': 'def', 'Impish': 'def', 'Calm': 'spd', 'Careful': 'spd' };
                                    const minus: any = { 'Modest': 'atk', 'Timid': 'atk', 'Adamant': 'spa', 'Jolly': 'spa' };
                                    if (plus[n] === s) return 1.1;
                                    if (minus[n] === s) return 0.9;
                                    return 1.0;
                                };
                                const nat = effectiveAttacker.nature || 'Serious';
                                const evs = effectiveAttacker.evs || {};
                                const calcSt = (base: number, ev: number, m: number) => Math.floor((base * 2 + 31 + Math.floor(ev / 4)) * 50 / 100 + 5) * m;
                                const dummyStats = { atk: calcSt(100, evs.atk || 0, getMult(nat, 'atk')), def: calcSt(100, evs.def || 0, getMult(nat, 'def')), spa: calcSt(100, evs.spa || 0, getMult(nat, 'spa')), spd: calcSt(100, evs.spd || 0, getMult(nat, 'spd')), spe: calcSt(100, evs.spe || 0, getMult(nat, 'spe')) };
                                const best = (Object.keys(dummyStats) as Array<keyof typeof dummyStats>).reduce((a, b) => dummyStats[a] >= dummyStats[b] ? a : b);
                                if (!effectiveAttacker.overrides) effectiveAttacker.overrides = {};
                                effectiveAttacker.overrides.abilityOn = true;
                                effectiveAttacker.overrides.boostedStat = best;
                            }
                        }

                        const result = calc.calculateReceivedDamage(
                            effectiveAttacker, userPoke, move,
                            attackerScenario.isTera, userScenario.isTera,
                            fieldArgs, settings?.isDynamaxed ?? false
                        );

                        // Special moves are unaffected by Intimidate's Atk drop (only Competitive's SpA+2 matters)
                        if (result.move.category === 'Special' && intimidateEffective && effectiveAttackerBase.ability !== 'Competitive') {
                            intimidateEffective = false;
                        }

                        const range = result.range();
                        const maxDmg = range[1];
                        if (maxDmg === 0) continue; // Filter Immunity

                        const userMaxHP = result.defender.stats.hp;
                        const minPercentage = Math.floor((range[0] / userMaxHP) * 100);
                        const maxPercentage = Math.floor((maxDmg / userMaxHP) * 100);

                        const defTypeLabel = getChampionsTypeLabel(result);
                        const damageDisplay = (minPercentage === maxPercentage
                            ? (range[0] === maxDmg ? `${minPercentage}%（${range[0]}）` : `${minPercentage}%（${range[0]}～${maxDmg}）`)
                            : `${minPercentage}%～${maxPercentage}%（${range[0]}～${maxDmg}）`) + defTypeLabel;

                        const ko = calculateBerryAdjustedKO(result, range[0], maxDmg);
                        const killDesc = ko.text ? translateText(ko.text) : calculateManualKO(userMaxHP, range[0], maxDmg);

                        // Filter Weak Moves (3HKO or worse)
                        if (settings?.excludeWeakMoves) {
                            // Revised Filter:
                            // Keep: Guaranteed 3HKO (確定3発) or better.
                            // Exclude: Random 3HKO (乱数3発) and anything worse (4HKO+).

                            // Check for 4 hits or more (4-9, 10+)
                            if (/[4-9]発|\d{2}発/.test(killDesc)) continue;

                            // Check for Random 3 hits (乱数3発)
                            // "乱数3発" means it's generally 4HKO but has a chance of 3. which is worse than Guaranteed 3HKO.
                            // "確定3発" is kept.
                            if (killDesc.includes('乱数3発')) continue;
                        }

                        const realHP = result.defender.stats.hp;

                        // Calculate defensive stats without rank modification
                        const userNature = userPoke.nature || 'Serious';
                        const natureRef: { [key: string]: string } = { 'Adamant': 'atk', 'Bravery': 'atk', 'Lonely': 'atk', 'Naughty': 'atk', 'Bold': 'def', 'Relaxed': 'def', 'Impish': 'def', 'Lax': 'def', 'Modest': 'spa', 'Mild': 'spa', 'Quiet': 'spa', 'Rash': 'spa', 'Calm': 'spd', 'Gentle': 'spd', 'Sassy': 'spd', 'Careful': 'spd', 'Timid': 'spe', 'Hasty': 'spe', 'Jolly': 'spe', 'Naive': 'spe' };
                        const natureAnti: { [key: string]: string } = { 'Modest': 'atk', 'Timid': 'atk', 'Calm': 'atk', 'Bold': 'atk', 'Adamant': 'spa', 'Impish': 'spa', 'Jolly': 'spa', 'Careful': 'spa' };

                        const defNatureMult = natureRef[userNature] === 'def' ? 1.1 : (natureAnti[userNature] === 'def' ? 0.9 : 1.0);
                        const spdNatureMult = natureRef[userNature] === 'spd' ? 1.1 : (natureAnti[userNature] === 'spd' ? 0.9 : 1.0);

                        const realDef = calcRealStatWithBase(baseStats.def, userPoke.evs.def, userPoke.ivs?.def || 31, defNatureMult, false);
                        const realSpD = calcRealStatWithBase(baseStats.spd, userPoke.evs.spd, userPoke.ivs?.spd || 31, spdNatureMult, false);

                        // Add rank display to defensive stats
                        const defRankValue = userPoke.ranks?.def || 0;
                        const spdRankValue = userPoke.ranks?.spd || 0;
                        const displayDef = defRankValue !== 0 ? `${realDef}(${defRankValue > 0 ? '+' : ''}${defRankValue})` : realDef;
                        const displaySpD = spdRankValue !== 0 ? `${realSpD}(${spdRankValue > 0 ? '+' : ''}${spdRankValue})` : realSpD;

                        // Stat label mapping for Booster Energy display
                        const statToBoostLabel: Record<string, string> = { atk: 'A', def: 'B', spa: 'C', spd: 'D', spe: 'S' };

                        // Helper to build comprehensive Field State string
                        const getFieldState = (args: any, isIntimidate?: boolean) => {
                            const parts = [];
                            if (args.weather && args.weather !== 'None') parts.push(t(args.weather));
                            if (args.terrain && args.terrain !== 'None') {
                                if (args.terrain === 'Electric') parts.push('エレキ');
                                else if (args.terrain === 'Psychic') parts.push('サイコ');
                                else parts.push(t(args.terrain));
                            }

                            // Global Ruins
                            if (args.isSwordOfRuin) parts.push('つるぎ');
                            if (args.isBeadsOfRuin) parts.push('たま');
                            if (args.isTabletsOfRuin) parts.push('おふだ');
                            if (args.isVesselOfRuin) parts.push('うつわ');

                            // Defender Side (Screens/Guard) - Reducing Damage
                            const def = args.defenderSide || {};
                            if (def.isReflect) parts.push('リフレク');
                            if (def.isLightScreen) parts.push('光の壁');
                            if (def.isFriendGuard) parts.push('フレガ');
                            if (def.isAuroraVeil) parts.push('ベール');

                            // Attacker Side (Helping Hand) - Boosting Damage
                            const att = args.attackerSide || {};
                            if (att.isHelpingHand) parts.push('手助け');

                            // Intimidate
                            if (isIntimidate) parts.push('いかく');

                            // Booster Energy / Protosynthesis / Quark Drive (only calculation-relevant boosts)
                            const relevantAtkStat = result.move.category === 'Physical' ? 'atk' : 'spa';
                            const atkBoost = effectiveAttacker.overrides?.boostedStat;
                            if (atkBoost === relevantAtkStat) {
                                parts.push(`相手${statToBoostLabel[atkBoost]}ブースト`);
                            }

                            // Damage-affecting abilities (active triggers only)
                            const abilityLabels = getActiveAbilityLabels({
                                atkAbility: result.attacker.ability,
                                defAbility: result.defender.ability,
                                move: result.move,
                                attackerTypes: (result.attacker.types as unknown as string[]) || [],
                                attackerStatus: result.attacker.status || undefined,
                                attackerAbilityOn: !!result.attacker.abilityOn,
                                isAttackerOpponent: true,
                            });
                            parts.push(...abilityLabels);

                            return parts.length > 0 ? parts.join(', ') : '-';
                        };

                        const fieldState = getFieldState(fieldArgs, intimidateEffective);

                        // Fix: "Psychic" matches both Type (Esper) and Move (Psychic) in translator.
                        const getTeraDisplay = (val: string) => {
                            if (val === '-' || !val) return '-';
                            const type = val.replace(' (テラ: ', '').replace(')', '');
                            return tType(type);
                        };

                        // Detect Spread Override for Display (Defense)
                        let moveNameDisplay = t(move);
                        const isSpreadOverride = (globalField?.global?.isSpreadDamage === false);
                        if (isSpreadOverride && ['allAdjacent', 'allAdjacentFoes'].includes(result.move.target || '')) {
                            moveNameDisplay += ' (単体)';
                        }

                        const row: any = { // Explicit any for indexing
                            'HP実数': realHP,
                            ...(result.move.category === 'Physical' ? { '防御実数': displayDef } : { '特防実数': displaySpD }),
                            '自分テラスタル': getTeraDisplay(userScenario.label),
                            '相手': `${t(attacker.species)}${attacker.extraLabel || ''}`,
                            '相手テラスタル': getTeraDisplay(attackerScenario.label),
                            '相手持ち物': formatVal(t(attacker.item)),
                            '技': moveNameDisplay,
                            '特性': formatVal(fieldState),
                            '相手攻撃実数': (() => {
                                // Get base stats for attacker species
                                const dummyAttacker = new (calcLib.Pokemon)(calcLib.Generations.get(gen), attacker.species);
                                const attackerBaseStats = (dummyAttacker as any).bs || (dummyAttacker.species as any).baseStats;

                                const statKey = result.move.category === 'Physical' ? 'atk' : 'spa';
                                const baseStatValue = attackerBaseStats[statKey];

                                // Calculate nature multiplier
                                const attackerNature = attacker.nature || 'Serious';
                                const natureRef: { [key: string]: string } = { 'Adamant': 'atk', 'Bravery': 'atk', 'Lonely': 'atk', 'Naughty': 'atk', 'Bold': 'def', 'Relaxed': 'def', 'Impish': 'def', 'Lax': 'def', 'Modest': 'spa', 'Mild': 'spa', 'Quiet': 'spa', 'Rash': 'spa', 'Calm': 'spd', 'Gentle': 'spd', 'Sassy': 'spd', 'Careful': 'spd', 'Timid': 'spe', 'Hasty': 'spe', 'Jolly': 'spe', 'Naive': 'spe' };
                                const natureAnti: { [key: string]: string } = { 'Modest': 'atk', 'Timid': 'atk', 'Calm': 'atk', 'Bold': 'atk', 'Adamant': 'spa', 'Impish': 'spa', 'Jolly': 'spa', 'Careful': 'spa' };
                                const natureMult = natureRef[attackerNature] === statKey ? 1.1 : (natureAnti[attackerNature] === statKey ? 0.9 : 1.0);

                                // Calculate actual stat value (before rank modification)
                                const ev = attacker.evs?.[statKey] || 0;
                                const iv = attacker.ivs?.[statKey] || 31;
                                const statValue = calcRealStatWithBase(baseStatValue, ev, iv, natureMult, false);

                                const rankValue = result.move.category === 'Physical' ? (attacker.ranks?.atk || 0) : (attacker.ranks?.spa || 0);
                                return rankValue !== 0 ? `${statValue}(${rankValue > 0 ? '+' : ''}${rankValue})` : statValue;
                            })(),
                            'ダメージ': damageDisplay,
                            '確定数': killDesc,
                            // New Fields
                            '相手特性': getDisplayAbility(effectiveAttacker.ability || '-', attacker.extraLabel || '', effectiveAttacker.item, fieldArgs.weather, fieldArgs.terrain),
                            '自分特性': getDisplayAbility(userPoke.ability || '-', variantLabel, userPoke.item, fieldArgs.weather, fieldArgs.terrain),
                            '自分持ち物': t(userPoke.item || '-'),
                            '備考': attacker.remarks || '',
                            '_meta': {

                                minDmg: range[0],
                                maxDmg: range[1],
                                species: attacker.species,
                                userTera: userScenario.isTera,
                                attackerTera: attackerScenario.isTera,
                                formattedName: `${t(attacker.species)}${attacker.extraLabel || ''}`,
                                // Context preservation for Line Calc
                                // effectiveAttacker には Intimidate(自分特性) による atk-1、ランクからの
                                // boosts、Paradox発動の overrides.abilityOn/boostedStat が適用済み。
                                // Phase 3 (processDefensiveLines) でもこれらを保持するため別途保存。
                                context: {
                                    userPoke, attacker, effectiveAttacker, move,
                                    userScenario, attackerScenario,
                                    fieldArgs
                                }
                            }
                        };

                        if (result.move.category === 'Physical') {
                            physDefResults.push(row);
                        } else if (result.move.category === 'Special') {
                            specDefResults.push(row);
                        }
                    }
                }
            }
        }
    } // END VARIANTS LOOP

    // =========================================================================
    // PHASE 2: Smart Deduplication
    // =========================================================================
    const finalAttackResults = smartDeduplicate(attackResults);
    const finalPhysDefResults = smartDeduplicate(physDefResults);
    const finalSpecDefResults = smartDeduplicate(specDefResults);

    // =========================================================================
    // PHASE 3: Targeted Line Calculations (Optimized)
    // =========================================================================

    // Helper: Define Tiers for Defensive Line Analysis
    const getAttackerTiers = (species: string) => {
        const fastMons = [
            'Flutter Mane', 'Chi-Yu', 'Chien-Pao', 'Iron Bundle', 'Koraidon', 'Miraidon',
            'Calyrex-Shadow', 'Zacian-Crowned', 'Zamazenta-Crowned', 'Dragapult',
            'Roaring Moon', 'Iron Valiant', 'Spectrier', 'Regieleki', 'Deoxys-Attack',
            'Ogerpon-Hearthflame', 'Ogerpon-Wellspring', 'Landorus-Therian' // Fast or frequently Scarf/Speed boosted
        ];
        const supportMons = [
            'Amoonguss', 'Clefairy', 'Grimmsnarl', 'Whimsicott', 'Comfey', 'Maushold',
            'Scream Tail', 'Pachirisu', 'Clefable', 'Farigiraf', 'Indeedee-F',
            'Murkrow', 'Torkoal', 'Pelipper', 'Ninetales-Alola', 'Politoed'
        ];

        // Branching Logic
        if (supportMons.includes(species)) {
            return [{ label: '1SP振り', type: '1sp' }];
        } else if (fastMons.includes(species)) {
            return [
                { label: '特化', type: 'Spec' },
                { label: '準特化', type: 'Semi' }
            ];
        } else {
            return [{ label: '特化', type: 'Spec' }];
        }
    };

    // 3.1 Defensive Lines (Based on Deduped Physical/Special Defense Results)
    // category is already known because phys/spec lists are pre-split in Phase 1.
    const processDefensiveLines = (dedupedResults: any[], targetList: any[], category: 'Physical' | 'Special') => {
        for (const r of dedupedResults) {
            const ctx = r['_meta'].context;
            if (!ctx) continue;

            // Re-run the Line Calc finding using the exact scenario from dedup
            const { attacker, userPoke, move, attackerScenario, userScenario, fieldArgs } = ctx;
            // effectiveAttacker は自分特性(Intimidate等)の相手への作用・ランク・Paradox状態が反映済み。
            // 旧データ互換のため未保存なら raw attacker へフォールバック。
            const activeAttacker = ctx.effectiveAttacker ?? attacker;

            if (move === 'Fake Out' || move === 'ねこだまし') continue;

            // Filter 0 Damage (Immunity) using Phase-1 meta — skips a full re-calc
            if ((r['_meta']?.maxDmg ?? 0) === 0) continue;

            const tiers = [
                { type: 'Registered', label: '登録値' },
                { type: 'Spec', label: '特化' },
                { type: 'Semi', label: '無補正32SP' }
            ];

            // Prepare Result Row
            // Combine HP + Def/SpD into 必要実数値 (e.g. "H207B120" or "H207D130")
            const hpVal = r['HP実数'];
            const defVal = category === 'Physical' ? r['防御実数'] : r['特防実数'];
            const defKey = category === 'Physical' ? 'B' : 'D';
            const row: any = {
                // Initial Default Values
                '必要実数値': `H${hpVal}${defKey}${defVal}`,
                '必要SP': '-', 'BD振り': '-',
                '相手火力': '-',
                '特化': '-', '特化BD振り': '-',
                '無補正32SP': '-', '無補正32SPBD振り': '-',

                // Values from Source
                'HP実数': r['HP実数'],
                ...(category === 'Physical' ? { '防御実数': r['防御実数'] } : { '特防実数': r['特防実数'] }),
                '自分テラスタル': r['自分テラスタル'],
                '自分特性': r['自分特性'],
                '自分持ち物': r['自分持ち物'],
                '相手': r['相手'],
                '相手テラスタル': r['相手テラスタル'],
                '相手持ち物': r['相手持ち物'],
                '技': r['技'],
                '特性': r['特性'],
                '備考': r['備考'] || '',
                '_meta': r['_meta'] // Ensure meta is passed for icons
            };

            // Get Opponent Base Stats for Real Stat display
            const attackerRawStats = calcLib.Generations.get(gen).species.get(calcLib.toID(attacker.species))?.baseStats;

            let slotIndex = 1;
            let hasMeaningfulResult = false;

            for (const tier of tiers) {
                // Configure Attacker for Tier (effectiveAttacker を起点にすることで
                // 自分特性 Intimidate による相手 atk-1 や Paradox 発動状態を保持)
                const tierAttacker = clonePokeConfig(activeAttacker);
                // const tierLabel = tier.label; // Label no longer used in column

                // Set Nature and EVs
                const statKey = category === 'Physical' ? 'atk' : 'spa';

                if (tier.type === 'Spec') {
                    tierAttacker.evs[statKey] = 32; // Max SP
                    tierAttacker.nature = category === 'Physical' ? 'Adamant' : 'Modest';
                } else if (tier.type === 'Semi') {
                    tierAttacker.evs[statKey] = 32; // Max SP, neutral nature
                    tierAttacker.nature = category === 'Physical' ? 'Jolly' : 'Timid';
                } else if (tier.type === '1sp') {
                    tierAttacker.evs[statKey] = 1; // 1 SP, neutral nature
                    tierAttacker.nature = 'Serious';
                } else if (tier.type === 'Registered') {
                    // Use existing attacker config (already cloned into tierAttacker)
                    // No changes needed
                }

                // Run Line Explorer (H振り mode: BD capped at 2)
                const lineRes = explorer.findDefensiveLine(
                    tierAttacker, userPoke, move, category as 'Physical' | 'Special',
                    attackerScenario.isTera, userScenario.isTera,
                    fieldArgs, 'hp'
                );

                // BD振り mode: only run if H-mode succeeded. If H-mode couldn't
                // reach the threshold even with full investment, BD-only is
                // also impossible — skip to save work.
                const lineResBD = (lineRes && lineRes.success && !lineRes.isMaxFallback)
                    ? explorer.findDefensiveLine(
                        tierAttacker, userPoke, move, category as 'Physical' | 'Special',
                        attackerScenario.isTera, userScenario.isTera,
                        fieldArgs, 'bd'
                    )
                    : null;

                if (lineRes) {
                    if (lineRes.thresholdDesc !== '確5以上') {
                        hasMeaningfulResult = true;
                    }

                    // Choose EVs based on defLineMode setting
                    const useEfficient = settings?.defLineMode === 'efficient';
                    const displayEvs = (useEfficient && lineRes.efficientEvs) ? lineRes.efficientEvs : lineRes.evs;

                    if (slotIndex === 1 && lineRes.success) {
                        const nature = lineRes.nature || userPoke.nature;
                        const natureBoosts: { [key: string]: string } = {
                            'Bold': 'def', 'Calm': 'spd', 'Impish': 'def', 'Careful': 'spd',
                            'Modest': 'atk', 'Adamant': 'atk', 'Timid': 'spe', 'Jolly': 'spe'
                        };
                        const boostedStat = natureBoosts[nature];
                        const getMult = (s: string) => s === boostedStat ? 1.1 : 1.0;
                        const realHP = calcStat('hp', displayEvs.hp);
                        const displayDef = calcStat('def', displayEvs.def || 0, 31, getMult('def'));
                        const displaySpD = calcStat('spd', displayEvs.spd || 0, 31, getMult('spd'));
                        let defText = displayDef.toString();
                        let spdText = displaySpD.toString();
                        if (category === 'Physical' && nature === 'Bold' && userPoke.nature !== 'Bold') defText += '↑';
                        if (category === 'Special' && nature === 'Calm' && userPoke.nature !== 'Calm') spdText += '↑';

                        row['HP実数'] = realHP;
                        if (category === 'Physical') row['防御実数'] = defText;
                        else row['特防実数'] = spdText;
                        const updatedDefVal = category === 'Physical' ? defText : spdText;
                        row['必要実数値'] = `H${realHP}${defKey}${updatedDefVal}`;
                    }

                    // Calculate Opponent Real Stat

                    const baseStatVal = attackerRawStats ? attackerRawStats[statKey] : 0;
                    // For registered, we need actual mult.
                    let oppNatureMult = 1.0;
                    if (tier.type === 'Registered') {
                        // Calc from tierAttacker.nature
                        // ... logic ...
                        const n = tierAttacker.nature;
                        const plus: any = { 'Adamant': 'atk', 'Modest': 'spa', 'Jolly': 'spe', 'Timid': 'spe', 'Bold': 'def', 'Impish': 'def', 'Calm': 'spd', 'Careful': 'spd' };
                        const minus: any = { 'Modest': 'atk', 'Timid': 'atk', 'Adamant': 'spa', 'Jolly': 'spa' };
                        // Simplified check for Atk/SpA
                        if ((category === 'Physical' && plus[n] === 'atk') || (category === 'Special' && plus[n] === 'spa')) oppNatureMult = 1.1;
                        else if ((category === 'Physical' && minus[n] === 'atk') || (category === 'Special' && minus[n] === 'spa')) oppNatureMult = 0.9;
                    } else {
                        // As before
                        oppNatureMult =
                            (tierAttacker.nature === 'Jolly' && category === 'Physical' && statKey === 'atk') ||
                                (tierAttacker.nature === 'Timid' && category === 'Special' && statKey === 'spa')
                                ? 1.0 : (
                                    (tierAttacker.nature === 'Adamant' && category === 'Physical') ||
                                        (tierAttacker.nature === 'Modest' && category === 'Special')
                                        ? 1.1 : (
                                            (tierAttacker.nature === 'Modest' && category === 'Physical') ||
                                                (tierAttacker.nature === 'Timid' && category === 'Physical') ||
                                                (tierAttacker.nature === 'Adamant' && category === 'Special') ||
                                                (tierAttacker.nature === 'Jolly' && category === 'Special')
                                                ? 0.9 : 1.0
                                        )
                                );
                    }


                    const oppSp = tierAttacker.evs[statKey] || 0;
                    const oppRealStat = calcRealStatWithBase(baseStatVal, oppSp, 31, oppNatureMult, false);
                    let oppArrow = '';
                    if (oppNatureMult > 1.0) oppArrow = '↑';
                    else if (oppNatureMult < 1.0) oppArrow = '↓';
                    const oppStatLabel = statKey === 'atk' ? 'A' : 'C';
                    const oppPowerStr = `${oppRealStat}(${oppStatLabel}${oppSp}${oppArrow})`;

                    let resStr = '';
                    if (!lineRes.success && lineRes['thresholdDesc']) {
                        if (lineRes['thresholdDesc'] === '解なし') resStr = '無理';
                        else resStr = lineRes['thresholdDesc'];
                    } else if (!lineRes.success) {
                        resStr = '無理';
                    } else {
                        const evParts = [];
                        if (displayEvs.hp > 0) evParts.push(`H${displayEvs.hp}`);
                        if (displayEvs.def > 0) evParts.push(`B${displayEvs.def}`);
                        if (displayEvs.spd > 0) evParts.push(`D${displayEvs.spd}`);
                        const evStr = evParts.length > 0 ? evParts.join(' ') : '無振り';
                        const w = lineRes.thresholdDesc || '耐え';
                        resStr = `${evStr} (${w})`;
                    }

                    // Format BD振り result (SP values only, no threshold/RNG text)
                    let bdStr: string;
                    if (!lineRes.success) {
                        // Mirror H-mode text when no investment is needed (e.g. 確5以上)
                        bdStr = resStr;
                    } else if (lineRes.isMaxFallback) {
                        // Max-invest fallback: no BD-biased alternative makes sense — mirror H-column.
                        bdStr = resStr;
                    } else if (!lineResBD || !lineResBD.success) {
                        bdStr = '無理';
                    } else {
                        const bdDisplayEvs = (useEfficient && lineResBD.efficientEvs) ? lineResBD.efficientEvs : lineResBD.evs;
                        const bdParts: string[] = [];
                        if ((bdDisplayEvs.hp ?? 0) > 0) bdParts.push(`H${bdDisplayEvs.hp}`);
                        if ((bdDisplayEvs.def ?? 0) > 0) bdParts.push(`B${bdDisplayEvs.def}`);
                        if ((bdDisplayEvs.spd ?? 0) > 0) bdParts.push(`D${bdDisplayEvs.spd}`);
                        bdStr = bdParts.length > 0 ? bdParts.join(' ') : '無振り';
                    }

                    // Map to new Columns based on Tier
                    if (tier.type === 'Registered') {
                        row['必要SP'] = resStr;
                        row['BD振り'] = bdStr;
                        // 相手火力 = 登録値の相手A/C実数値 + SP表記（攻撃側の「相手耐久」と対応）
                        // 例: "205(C32↑)" — 実数値の後ろに SP と性格補正矢印
                        row['相手火力'] = oppPowerStr;
                    } else if (tier.type === 'Spec') {
                        row['特化'] = resStr;
                        row['特化BD振り'] = bdStr;
                    } else if (tier.type === 'Semi') {
                        row['無補正32SP'] = resStr;
                        row['無補正32SPBD振り'] = bdStr;
                    }

                } else {
                    if (tier.type === 'Registered') {
                        row['必要SP'] = '無理';
                        row['BD振り'] = '無理';
                    } else if (tier.type === 'Spec') {
                        row['特化'] = '無理';
                        row['特化BD振り'] = '無理';
                    } else if (tier.type === 'Semi') {
                        row['無補正32SP'] = '無理';
                        row['無補正32SPBD振り'] = '無理';
                    }
                }

                slotIndex++;
            }
            if (hasMeaningfulResult) targetList.push(row);
        };
    };

    processDefensiveLines(finalPhysDefResults, physDefLineResults, 'Physical');
    processDefensiveLines(finalSpecDefResults, specDefLineResults, 'Special');

    // 3.2 Offensive Lines
    for (const r of finalAttackResults) {
        const ctx = r['_meta'].context;
        if (!ctx) continue;
        const { userPoke, defender, move, userScenario, defenderScenario, fieldArgs } = ctx;

        const isMainMove = move === mainMove;

        // Revised Tiers for Offensive Line (Champions SP: H1=1SP, H32=32SP max)
        const tiers = [
            { label: '登録値', evs: defender.evs, nature: defender.nature },
            { label: 'H1', evs: { hp: 1, def: 0, spd: 0 }, nature: 'Hardy' },
            { label: 'H32', evs: { hp: 32, def: 0, spd: 0 }, nature: 'Hardy' },
            { label: 'HB/HD特化', evs: { hp: 32 }, nature: 'Benefit' }
        ];
        const tierResults: { [key: string]: string } = {};

        // Category via lightweight Move lookup; immunity via Phase-1 meta
        let category: 'Physical' | 'Special';
        try {
            const cat = new calcLib.Move(gen9Cached, move).category;
            if (cat !== 'Physical' && cat !== 'Special') continue;
            category = cat;
        } catch {
            continue;
        }
        if ((r['_meta']?.maxDmg ?? 0) === 0) continue;

        // 相手防御実数 is already computed in Phase 1 (may include rank suffix)
        const defenderBulkStat = parseInt(String(r['相手防御実数'] || '0'), 10) || 0;

        let registeredTierStatStr = '-'; // Store required stat for Registered Case

        for (const tier of tiers) {
            const target = clonePokeConfig(defender);
            // Apply Tier Config
            if (tier.label === '登録値') {
                // Use defender as is
            } else {
                target.evs = { ...defender.evs, ...tier.evs };
                if (tier.label === 'HB/HD特化') {
                    if (category === 'Physical') {
                        target.evs.def = 32; // Max SP
                        target.nature = 'Bold';
                    } else {
                        target.evs.spd = 32; // Max SP
                        target.nature = 'Calm';
                    }
                } else {
                    target.nature = tier.nature;
                }
            }

            // Probe max investment once to pick the best achievable threshold,
            // then binary-search only that tier (was: up to 4 full searches).
            const statLabel = category === 'Physical' ? 'A' : 'C';
            const sKey = category === 'Physical' ? 'atk' : 'spa';
            const posNature = category === 'Physical' ? 'Adamant' : 'Modest';
            const probeUser = withEvsAndNature(userPoke, { [sKey]: 32 }, posNature);
            const probeRes = calc.calculateDamage(probeUser, target, move, userScenario.isTera, defenderScenario.isTera, fieldArgs);
            const probeMin = probeRes.range()[0];
            const probeHP = probeRes.defender.stats.hp;

            let bestThreshold: 'OHKO' | '2HKO' | '3HKO' | '4HKO' | null = null;
            if (probeMin >= probeHP) bestThreshold = 'OHKO';
            else if (probeMin * 2 >= probeHP) bestThreshold = '2HKO';
            else if (probeMin * 3 >= probeHP) bestThreshold = '3HKO';
            else if (probeMin * 4 >= probeHP) bestThreshold = '4HKO';

            if (bestThreshold) {
                const res = explorer.findOffensiveLine(userPoke, target, move, bestThreshold, userScenario.isTera, defenderScenario.isTera, fieldArgs);
                if (res.success) {
                    const koNum = bestThreshold === 'OHKO' ? 1 : bestThreshold[0];
                    const usedBoostedNature = !!res.nature;
                    const arrow = usedBoostedNature ? '↑' : '';
                    tierResults[tier.label] = `確${koNum}: ${statLabel}${res.evs[sKey]}${arrow}`;

                    if (tier.label === '登録値' && res.stat) {
                        const rankValue = userPoke.ranks?.[sKey] || 0;
                        const natureMult = usedBoostedNature ? 1.1 : 1.0;
                        const requiredSP = res.evs[sKey];
                        const baseStatValue = calcRealStatWithBase(baseStats[sKey], requiredSP, 31, natureMult, false);

                        registeredTierStatStr = rankValue !== 0
                            ? `${baseStatValue}(${rankValue > 0 ? '+' : ''}${rankValue})`
                            : baseStatValue.toString();
                    }
                } else {
                    tierResults[tier.label] = '-';
                }
            } else {
                tierResults[tier.label] = '-';
            }
        }

        const getBestResult = (targetConfig: any) => {
            const bestNature = category === 'Physical' ? 'Adamant' : 'Modest';
            const statLabel = category === 'Physical' ? 'A' : 'C';
            const statKey = category === 'Physical' ? 'atk' : 'spa';
            const bestUser = withEvsAndNature(userPoke, { [statKey]: 32 }, bestNature);
            const res = calc.calculateDamage(bestUser, targetConfig, move, userScenario.isTera, defenderScenario.isTera, fieldArgs);
            const range = res.range();
            const minDmg = range[0];
            const maxDmg = range[1];
            const targetHP = res.defender.stats.hp;

            // Compact form: "確1: C32↑"
            const max = `${statLabel}32↑`;

            // Guaranteed Check
            if (minDmg >= targetHP) return { ko: 1, desc: `確1: ${max}`, display: true };
            if (minDmg * 2 >= targetHP) return { ko: 2, desc: `確2: ${max}`, display: true };
            if (minDmg * 3 >= targetHP) return { ko: 3, desc: `確3: ${max}`, display: true };
            if (minDmg * 4 >= targetHP) return { ko: 4, desc: `確4: ${max}`, display: true };

            // Start Probabilistic Check (Random)
            // If Max roll can kill in X hits
            if (maxDmg >= targetHP) return { ko: 1, desc: `乱数1発: ${max}`, display: true };
            if (maxDmg * 2 >= targetHP) return { ko: 2, desc: `乱数2発: ${max}`, display: true };
            if (maxDmg * 3 >= targetHP) return { ko: 3, desc: `乱数3発: ${max}`, display: true };
            if (maxDmg * 4 >= targetHP) return { ko: 4, desc: `乱数4発: ${max}`, display: true };

            return { ko: 5, desc: '無理', display: false };
        };

        let bestKo = 99;
        for (const tier of tiers) {
            if (tierResults[tier.label] !== '-') {
                if (tier.label === 'HB/HD特化') bestKo = Math.min(bestKo, 2);
                continue;
            }
            const target = clonePokeConfig(defender);
            // Apply Tier Config again for BestResult calc
            if (tier.label === '登録値') {
                // Keep
            } else {
                target.evs = { ...defender.evs, ...tier.evs };
                if (tier.label === 'HB/HD特化') {
                    if (category === 'Physical') { target.evs.def = 32; target.nature = 'Bold'; }
                    else { target.evs.spd = 32; target.nature = 'Calm'; }
                } else target.nature = tier.nature;
            }

            const best = getBestResult(target);
            if (best.display) {
                if (isMainMove) {
                    tierResults[tier.label] = best.desc;
                    if (tier.label === 'HB/HD特化') bestKo = Math.min(bestKo, best.ko);

                    // Fallback stat for Registered if main calc failed but BestResult works
                    if (tier.label === '登録値' && registeredTierStatStr === '-') {
                        // Extract stat from best.desc? "確1: ... (183)"
                        const m = best.desc.match(/\((\d+)\)$/);
                        if (m) registeredTierStatStr = m[1];
                    }
                }
            } else {
                if (tier.label === 'HB/HD特化') bestKo = Math.min(bestKo, 4);
            }
        }

        const anyCellFilled = Object.values(tierResults).some(val => val !== '-');
        if (anyCellFilled) {
            offensiveLines.push({
                '状況': r['状況'],
                '必要実数値': registeredTierStatStr, // Renamed from 自分実数値 to match Header
                '自分特性': r['自分特性'],
                '自分テラスタル': r['自分テラスタル'],
                '自分持ち物': r['自分持ち物'],
                '技': t(move),
                'MT': r['自分持ち物'], // Temp workaround if needed, but r has it.
                '相手': r['相手'],
                '相手特性': r['相手特性'],
                '相手テラスタル': r['相手テラスタル'],
                '相手持ち物': r['相手持ち物'],
                '相手耐久': `${r['相手HP']}-${defenderBulkStat}`,
                '必要SP': tierResults['登録値'],
                'H1': tierResults['H1'],
                'H32': tierResults['H32'],
                'HB/HD特化': tierResults['HB/HD特化'],
                '特性': r['特性'],
                '備考': r['備考'] || '',
                '_meta': r['_meta'] // Add meta for icons
            });
        }
    }

    // Deduplicate Results for Line (Keep existing simple Deduplication for LINES because we generated them from deduped sources,
    // but multiple Attack Scenarios (e.g. user variants) might still yield similar Lines?
    // Actually, simple dedup is still good safe-guard.)
    // New Headers for Split Columns
    const defLineHeadersPhys = ['必要実数値', '必要SP', '自分テラスタル', '相手', '相手テラスタル', '相手持ち物', '技', '特性', '相手火力', '特化', '無補正32SP'];
    const defLineHeadersSpec = ['必要実数値', '必要SP', '自分テラスタル', '相手', '相手テラスタル', '相手持ち物', '技', '特性', '相手火力', '特化', '無補正32SP'];

    let physLineUnique = deduplicateResults(physDefLineResults, defLineHeadersPhys);
    let specLineUnique = deduplicateResults(specDefLineResults, defLineHeadersSpec);

    // We can also reuse smartDeduplicate for Offensive Lines if we wanted, but sticking to existing helper is fine.

    const physLineFiltered = filterRedundantSameResult(physLineUnique);
    const specLineFiltered = filterRedundantSameResult(specLineUnique);

    // Strip heavy Phase-1 context (full poke configs + fieldArgs) before serializing
    // to the client. Icons only need _meta.species / tera flags.
    stripMetaContext(finalAttackResults);
    stripMetaContext(finalPhysDefResults);
    stripMetaContext(finalSpecDefResults);
    stripMetaContext(physLineFiltered);
    stripMetaContext(specLineFiltered);
    stripMetaContext(offensiveLines);

    return {
        attack: finalAttackResults,
        defense: {
            physical: finalPhysDefResults,
            special: finalSpecDefResults
        },
        defenseLine: {
            physical: physLineFiltered,
            special: specLineFiltered
        },
        offensiveLine: offensiveLines
    };
}
