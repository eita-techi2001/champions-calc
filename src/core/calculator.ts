
import { calculate, Generations, Pokemon, Move, Field } from '@smogon/calc';
import { UserPokemonConfig, MetaPokemonVariant } from '../types';
import { getMegaData } from '../data/mega_evolutions';

const gen9 = Generations.get(9);
const gen8 = Generations.get(8); // For Dynamax calculations (gen 8 mechanic)
const gen = gen9; // Default generation
const field = new Field({ gameType: 'Doubles' });

// Fixed-count multi-hit moves that should always use their natural hit count
const FIXED_MULTIHIT_MOVES = new Set([
    'Triple Axel', 'Triple Kick', 'Surging Strikes',
    'Population Bomb', 'Tachyon Cutter',
]);

// Z-crystal item → move type mapping
const Z_CRYSTAL_TYPES: Record<string, string> = {
    'Normalium Z': 'Normal', 'Fightinium Z': 'Fighting', 'Flyinium Z': 'Flying',
    'Poisonium Z': 'Poison', 'Groundium Z': 'Ground', 'Rockium Z': 'Rock',
    'Buginium Z': 'Bug', 'Ghostium Z': 'Ghost', 'Steelium Z': 'Steel',
    'Firium Z': 'Fire', 'Waterium Z': 'Water', 'Grassium Z': 'Grass',
    'Electrium Z': 'Electric', 'Psychium Z': 'Psychic', 'Icium Z': 'Ice',
    'Dragonium Z': 'Dragon', 'Darkinium Z': 'Dark', 'Fairium Z': 'Fairy',
    // Species-specific Z-crystals
    'Tapunium Z': 'Fairy', 'Incinium Z': 'Dark', 'Decidium Z': 'Ghost',
    'Primarium Z': 'Water', 'Pikanium Z': 'Electric', 'Aloraichium Z': 'Electric',
    'Snorlium Z': 'Normal', 'Eevium Z': 'Normal', 'Mewnium Z': 'Psychic',
    'Lunalium Z': 'Ghost', 'Solganium Z': 'Steel', 'Ultranecrozium Z': 'Psychic',
    'Mimikium Z': 'Fairy', 'Marshadium Z': 'Ghost', 'Kommonium Z': 'Normal',
    'Lycanium Z': 'Ghost', 'Stakatium Z': 'Fighting', 'Pikashunium Z': 'Electric',
};

// Max Move name by move type (for Dynamax)
const MAX_MOVE_BY_TYPE: Record<string, string> = {
    'Normal': 'Max Strike',
    'Fire': 'Max Flare',
    'Water': 'Max Geyser',
    'Electric': 'Max Lightning',
    'Grass': 'Max Overgrowth',
    'Ice': 'Max Hailstorm',
    'Fighting': 'Max Knuckle',
    'Poison': 'Max Ooze',
    'Ground': 'Max Quake',
    'Flying': 'Max Airstream',
    'Psychic': 'Max Mindstorm',
    'Bug': 'Max Flutterby',
    'Rock': 'Max Rockfall',
    'Ghost': 'Max Phantasm',
    'Dragon': 'Max Wyrmwind',
    'Dark': 'Max Darkness',
    'Steel': 'Max Steelspike',
    'Fairy': 'Max Starfall',
};

// Gigantamax species → { type: G-Max move type, move: G-Max move name }
// Only moves of the matching type become the G-Max move; other types use regular Max Moves
const GMAX_SPECIES_MOVES: Record<string, { type: string; move: string }> = {
    'Charizard':    { type: 'Fire',     move: 'G-Max Wildfire' },
    'Venusaur':     { type: 'Grass',    move: 'G-Max Vine Lash' },
    'Blastoise':    { type: 'Water',    move: 'G-Max Cannonade' },
    'Pikachu':      { type: 'Electric', move: 'G-Max Volt Crash' },
    'Meowth':       { type: 'Normal',   move: 'G-Max Gold Rush' },
    'Eevee':        { type: 'Normal',   move: 'G-Max Cuddle' },
    'Butterfree':   { type: 'Bug',      move: 'G-Max Befuddle' },
    'Machamp':      { type: 'Fighting', move: 'G-Max Chi Strike' },
    'Gengar':       { type: 'Ghost',    move: 'G-Max Terror' },
    'Kingler':      { type: 'Water',    move: 'G-Max Foam Burst' },
    'Lapras':       { type: 'Ice',      move: 'G-Max Resonance' },
    'Snorlax':      { type: 'Normal',   move: 'G-Max Replenish' },
    'Garbodor':     { type: 'Poison',   move: 'G-Max Malodor' },
    'Melmetal':     { type: 'Steel',    move: 'G-Max Meltdown' },
    'Rillaboom':    { type: 'Grass',    move: 'G-Max Drum Solo' },
    'Cinderace':    { type: 'Fire',     move: 'G-Max Fireball' },
    'Inteleon':     { type: 'Water',    move: 'G-Max Hydrosnipe' },
    'Corviknight':  { type: 'Flying',   move: 'G-Max Wind Rage' },
    'Orbeetle':     { type: 'Psychic',  move: 'G-Max Gravitas' },
    'Drednaw':      { type: 'Water',    move: 'G-Max Stonesurge' },
    'Coalossal':    { type: 'Rock',     move: 'G-Max Volcalith' },
    'Flapple':      { type: 'Grass',    move: 'G-Max Tartness' },
    'Appletun':     { type: 'Grass',    move: 'G-Max Sweetness' },
    'Sandaconda':   { type: 'Ground',   move: 'G-Max Sandblast' },
    'Toxtricity':   { type: 'Electric', move: 'G-Max Stun Shock' },
    'Centiskorch':  { type: 'Fire',     move: 'G-Max Centiferno' },
    'Hatterene':    { type: 'Fairy',    move: 'G-Max Smite' },
    'Grimmsnarl':   { type: 'Dark',     move: 'G-Max Snooze' },
    'Alcremie':     { type: 'Fairy',    move: 'G-Max Finale' },
    'Copperajah':   { type: 'Steel',    move: 'G-Max Steelsurge' },
    'Duraludon':    { type: 'Dragon',   move: 'G-Max Depletion' },
    'Urshifu':      { type: 'Dark',     move: 'G-Max One Blow' },
    'Urshifu-Rapid-Strike': { type: 'Water', move: 'G-Max Rapid Flow' },
};

// Champions-new ability hooks. @smogon/calc 0.11.0 doesn't recognize these names,
// so we patch the move/field manually before calling calculate(). Mutates the
// passed-in moveOverrides and fieldOptions objects.
//
// Implemented:
//   ドラゴンスキン (Dragon Skin) — Pixilate template for Dragon type. Normal-type
//     attacking moves become Dragon-type with ×1.2 base power. STAB applies
//     naturally because @smogon/calc already gives Mega Feraligatr its Water/Dragon
//     typing internally.
//   メガソーラー (Mega Solar) — when this Pokemon attacks, weather becomes Sun
//     for that attack. Same effect path as Drought, but applied per-attack.
//   Fire Mane / ほのおのたてがみ (Pyroar-Mega) — boosts the power of this Pokemon's
//     Fire-type attacking moves ×1.5. Multiplies on top of any Z/Dynamax basePower
//     override already set. (DB stores this ability in English, hence the EN match.)
function applyChampionsAbilityHooks(
    attackerAbility: string | undefined,
    move: Move,
    moveOverrides: any,
    fieldOptions: any,
): void {
    if (!attackerAbility) return;

    if (attackerAbility === 'ドラゴンスキン') {
        // Only convert damaging Normal-type moves; status moves and other types pass through.
        if (move.type === 'Normal' && (move.bp ?? 0) > 0) {
            moveOverrides.type = 'Dragon';
            moveOverrides.basePower = Math.floor((move.bp ?? 0) * 1.2);
        }
    }

    if (attackerAbility === 'メガソーラー') {
        // Force Sun while this Pokemon is attacking. Overrides any user-set weather.
        fieldOptions.weather = 'Sun';
    }

    if (attackerAbility === 'Fire Mane' || attackerAbility === 'ほのおのたてがみ') {
        // Fire-type attacking moves get ×1.5 power. Use any already-applied
        // basePower override (Z/Dynamax) as the base so the boost stacks correctly.
        if (move.type === 'Fire' && (move.bp ?? 0) > 0) {
            const baseBp = moveOverrides.basePower ?? move.bp ?? 0;
            moveOverrides.basePower = Math.floor(baseBp * 1.5);
        }
    }
}

// Champions-new abilities whose PASSIVE/defensive effect aliases a real ability that
// @smogon/calc already understands. Applied ONLY to the calc-engine Pokemon; the
// original Champions name is kept everywhere else (display, ability branches, ranks).
//   Eelevate / うなぎのぼり (Eelektross-Mega) — ふゆう+じしんかじょう. The Levitate half
//     (Ground immunity) is modeled here. The Moxie half (Atk +1 on KO) is intentionally
//     NOT auto-applied — it's left to the manual stat-ranks system, consistent with how
//     every other KO-boost ability is handled in this calculator.
const CHAMPIONS_ABILITY_ENGINE_ALIASES: Record<string, string> = {
    'Eelevate': 'Levitate',
    'うなぎのぼり': 'Levitate',
};

// Aura Guard (Mega Lucario Z) halves damage from contact moves. The installed
// @smogon/calc predates this Champions-only ability, so apply its final modifier
// to every damage roll (including nested multi-hit rolls) after calculation.
function applyChampionsDefenderAbility<T extends { damage: unknown }>(result: T, defenderAbility: string | undefined, move: Move): T {
    if (defenderAbility !== 'Aura Guard' || !move.flags?.contact) return result;

    const halve = (damage: unknown): unknown => {
        if (Array.isArray(damage)) return damage.map(halve);
        if (typeof damage !== 'number') return damage;
        return damage > 0 ? Math.max(1, Math.floor(damage / 2)) : damage;
    };

    result.damage = halve(result.damage);
    return result;
}

export class DamageCalculator {
    /** Z-crystal item name → move type (null if not a Z-crystal) */
    static getZCrystalType(item: string): string | null {
        return Z_CRYSTAL_TYPES[item] ?? null;
    }

    /** Convert base move BP to Z-move BP */
    static getZMovePower(basePower: number): number {
        if (basePower <= 0) return 0;
        if (basePower >= 130) return 200;
        if (basePower >= 110) return 185;
        if (basePower >= 100) return 180;
        if (basePower >= 90) return 175;
        if (basePower >= 80) return 160;
        if (basePower >= 70) return 140;
        if (basePower >= 60) return 120;
        return 100;
    }

    /** Convert base move BP to Dynamax Max Move BP (0 = status move → Max Guard, no damage) */
    static getMaxMovePower(basePower: number): number {
        if (basePower <= 0) return 0;
        if (basePower >= 150) return 150;
        if (basePower >= 110) return 140;
        if (basePower >= 75) return 130;
        if (basePower >= 60) return 120;
        return 110;
    }

    /** Returns true if the species has a Gigantamax form */
    static canGigantamax(species: string): boolean {
        return species in GMAX_SPECIES_MOVES;
    }

    /**
     * Get G-Max move name for a species + move type combination.
     * Returns null if the species can't Gigantamax, or if the move type doesn't match the G-Max type.
     * Falls back to regular Max Move for non-matching types.
     */
    static getGMaxMoveName(species: string, moveType: string): string | null {
        const gmax = GMAX_SPECIES_MOVES[species];
        if (!gmax) return null;
        if (gmax.type !== moveType) return null;
        return gmax.move;
    }

    /**
     * Get Max Move name and BP for a base move (uses gen 8 move data).
     * Returns null for status moves (they become Max Guard, dealing no damage).
     */
    static getMaxMoveName(moveName: string): { name: string; bp: number } | null {
        try {
            const baseMove = new Move(gen8, moveName);
            if (baseMove.category === 'Status') return null;
            const maxName = MAX_MOVE_BY_TYPE[baseMove.type];
            if (!maxName) return null;
            const bp = DamageCalculator.getMaxMovePower(baseMove.bp);
            return { name: maxName, bp };
        } catch {
            return null;
        }
    }

    // Convert User/Meta config to @smogon/calc Pokemon object
    private toCalcPokemon(
        config: UserPokemonConfig | MetaPokemonVariant,
        isDynamax: boolean = false,
        isTera: boolean = false,
        useGen8: boolean = false,
        alliesFainted?: number,
    ): Pokemon {
        const activeGen = useGen8 ? gen8 : gen9;

        // Champions: SP values (0-32) are stored in evs field. Convert SP→EV for smogon/calc.
        // 1 SP must translate to 1 final stat at Lv50; the Lv50 formula is
        //   floor((2*B + IV + EV/4) * 50/100) + 5
        // so +1 final stat requires EV/4 to grow by 2 ⇒ EV grows by 8 per SP.
        // (max 32 SP × 8 = 256 → clamped to 252; 252 and 256 give the same final stat
        // because the inner term parity is preserved.)
        // IVs are always 31 in Champions (removed from the game).
        const spToEv = (sp: number) => Math.min(252, (sp || 0) * 8);
        const rawEvs = config.evs;
        const convertedEvs = {
            hp: spToEv(rawEvs.hp),
            atk: spToEv(rawEvs.atk),
            def: spToEv(rawEvs.def),
            spa: spToEv(rawEvs.spa),
            spd: spToEv(rawEvs.spd),
            spe: spToEv(rawEvs.spe),
        };
        // 'Mega Stone' is a UI sentinel for "any mega stone" (M-A rule collapses the
        // per-stone entries into a single choice). Strip it so @smogon/calc doesn't try
        // to resolve a non-existent item — mega forms are already resolved via species.
        const itemForCalc = config.item === 'Mega Stone' ? '' : config.item;
        const options: any = {
            item: itemForCalc,
            nature: config.nature,
            ability: config.ability,
            evs: convertedEvs,
            ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
            boosts: (config as any).boosts,
            level: (config as any).level || 50,
        };

        // Apply Dynamax: library doubles HP and applies correct item interactions
        if (isDynamax) {
            options.isDynamaxed = true;
        }

        // Supreme Overlord / Last Respects use the number of fainted teammates.
        // smogon/calc reads this from attacker.alliesFainted for Supreme Overlord.
        if (alliesFainted && alliesFainted > 0) {
            options.alliesFainted = alliesFainted;
        }

        // Initialize overrides from config
        if ((config as any).overrides) {
            options.overrides = { ...(config as any).overrides };
            // Move specific overrides to top-level options
            if (options.overrides.abilityOn) {
                options.abilityOn = options.overrides.abilityOn;
                delete options.overrides.abilityOn;
            }
            if (options.overrides.boostedStat) {
                options.boostedStat = options.overrides.boostedStat;
                delete options.overrides.boostedStat;
            }
            if (options.overrides.curHP !== undefined) {
                options.curHP = options.overrides.curHP;
                delete options.overrides.curHP;
            }
            if (options.overrides.status) {
                options.status = options.overrides.status;
                delete options.overrides.status;
            }
        }

        if (isTera && config.teraType) {
            // Do NOT override types manually errors in loss of original STAB (Adaptability check)
            // options.overrides = { ...options.overrides, types: [config.teraType] };
            options.teraType = config.teraType;
        }

        // Extract gender from species name (e.g., "Incineroar (F)" -> species: "Incineroar", gender: "F")
        let cleanSpecies = config.species;
        let gender: 'M' | 'F' | undefined = undefined;
        const genderMatch = config.species.match(/\(([MF])\)$/);
        if (genderMatch) {
            gender = genderMatch[1] as 'M' | 'F';
            cleanSpecies = config.species.replace(/\s*\([MF]\)$/, '').trim();
        }

        // Add gender if extracted
        if (gender) {
            options.gender = gender;
        }

        // Mega Evolution: inject base stats and types via overrides
        const megaData = getMegaData(cleanSpecies);
        if (megaData) {
            options.overrides = {
                ...options.overrides,
                baseStats: megaData.baseStats,
                types: megaData.types,
            };
            if (!options.ability) {
                options.ability = megaData.ability;
            }
            cleanSpecies = megaData.baseSpecies;
        }

        // Alias Champions-new passive abilities to their @smogon/calc equivalent so
        // defensive effects (e.g. Eelevate's Levitate Ground immunity) are applied.
        if (options.ability && CHAMPIONS_ABILITY_ENGINE_ALIASES[options.ability]) {
            options.ability = CHAMPIONS_ABILITY_ENGINE_ALIASES[options.ability];
        }

        // Thermal Exchange prevents burns. Clear an imported/manually supplied
        // burn so @smogon/calc does not incorrectly halve physical damage.
        if (config.ability === 'Thermal Exchange' && options.status === 'brn') {
            delete options.status;
        }

        return new Pokemon(activeGen, cleanSpecies, options);
    }

    public calculateDamage(
        attackerConfig: UserPokemonConfig,
        defenderConfig: MetaPokemonVariant,
        moveName: string,
        isAttackerTera: boolean = false,
        isDefenderTera: boolean = false,
        fieldOptions: Partial<Field> & { isSpreadDamage?: boolean; multiHitCount?: number; faintedTeammates?: number } = {},
        extraOptions?: { bpOverride?: number; isDynamaxed?: boolean },
    ) {
        const isDynamaxed = extraOptions?.isDynamaxed ?? false;
        let bpOverride = extraOptions?.bpOverride;
        const useGen8 = isDynamaxed;
        const activeGen = useGen8 ? gen8 : gen9;
        const faintedTeammates = fieldOptions.faintedTeammates ?? 0;

        const attacker = this.toCalcPokemon(attackerConfig, isDynamaxed, isAttackerTera, useGen8, faintedTeammates);

        // Fix for Stellar Defense: Stellar type defensively retains original typing.
        const isDefenderStellar = isDefenderTera && defenderConfig.teraType === 'Stellar';
        const defender = this.toCalcPokemon(defenderConfig, false, isDefenderTera && !isDefenderStellar, useGen8);

        // Logic to Handle Spread Damage Rule
        const { isSpreadDamage = true, multiHitCount = 5, faintedTeammates: _ft, ...realFieldOptions } = fieldOptions;

        // Check original move target and apply overrides
        let move = new Move(activeGen, moveName);
        const moveOverrides: any = {};

        if (isSpreadDamage === false && ['allAdjacent', 'allAdjacentFoes'].includes(move.target)) {
            moveOverrides.target = 'normal';
        }

        // Set hits for multi-hit moves (only for variable-range moves like Bullet Seed [2,5])
        if (multiHitCount && !FIXED_MULTIHIT_MOVES.has(moveName) && move.hits > 1) {
            moveOverrides.hits = multiHitCount;
        }

        // Last Respects: BP = 50 + 50 × 味方が倒された数 (smogon/calc doesn't scale it).
        // Only applies when Z/Dynamax aren't already overriding BP.
        if (moveName === 'Last Respects' && bpOverride === undefined && faintedTeammates > 0) {
            bpOverride = 50 + 50 * faintedTeammates;
        }

        // BP override for Z-moves / Dynamax Max Moves (ensures correct per-base-move BP)
        if (bpOverride !== undefined && bpOverride > 0) {
            moveOverrides.basePower = bpOverride;
        }

        // Champions-new ability patches (Dragon Skin, Mega Solar). Run after the
        // standard overrides so manual basePower from Z/Dynamax wins, but before
        // the Move is rebuilt and the Field is constructed.
        applyChampionsAbilityHooks(attackerConfig.ability, move, moveOverrides, realFieldOptions);

        if (Object.keys(moveOverrides).length > 0) {
            move = new Move(activeGen, moveName, { overrides: moveOverrides });
        }

        // Merge field: Doubles when spread damage is on, Singles when off
        const currentField = new Field({ gameType: isSpreadDamage ? 'Doubles' : 'Singles', ...realFieldOptions });

        // Calculate
        const result = calculate(activeGen, attacker, defender, move, currentField);
        return applyChampionsDefenderAbility(result, defenderConfig.ability, move);
    }

    // Add more methods for scenarios (e.g., getting hit by meta)
    public calculateReceivedDamage(
        attackerConfig: MetaPokemonVariant,
        defenderConfig: UserPokemonConfig,
        moveName: string,
        isAttackerTera: boolean = false,
        isDefenderTera: boolean = false,
        fieldOptions: Partial<Field> & { isSpreadDamage?: boolean; multiHitCount?: number; faintedTeammates?: number } = {},
        isDefenderDynamaxed: boolean = false,
    ) {
        // When the user (defender) is Dynamaxed, use gen 8 so HP doubling and item interactions are correct
        const useGen8 = isDefenderDynamaxed;
        const activeGen = useGen8 ? gen8 : gen9;
        const faintedTeammates = fieldOptions.faintedTeammates ?? 0;

        const attacker = this.toCalcPokemon(attackerConfig, false, isAttackerTera, useGen8, faintedTeammates);

        // Fix for Stellar Defense (User as Defender)
        const isDefenderStellar = isDefenderTera && defenderConfig.teraType === 'Stellar';
        const defender = this.toCalcPokemon(defenderConfig, isDefenderDynamaxed, isDefenderTera && !isDefenderStellar, useGen8);

        const { isSpreadDamage = true, multiHitCount = 5, faintedTeammates: _ft, ...realFieldOptions } = fieldOptions;

        // Check original move target and apply overrides
        let move = new Move(activeGen, moveName);
        const moveOverrides: any = {};

        if (isSpreadDamage === false && ['allAdjacent', 'allAdjacentFoes'].includes(move.target)) {
            moveOverrides.target = 'normal';
        }

        // Set hits for multi-hit moves
        if (multiHitCount && !FIXED_MULTIHIT_MOVES.has(moveName) && move.hits > 1) {
            moveOverrides.hits = multiHitCount;
        }

        // Last Respects BP scaling (see calculateDamage for formula)
        if (moveName === 'Last Respects' && faintedTeammates > 0) {
            moveOverrides.basePower = 50 + 50 * faintedTeammates;
        }

        // Champions-new ability patches (attacker = meta opponent here)
        applyChampionsAbilityHooks(attackerConfig.ability, move, moveOverrides, realFieldOptions);

        if (Object.keys(moveOverrides).length > 0) {
            move = new Move(activeGen, moveName, { overrides: moveOverrides });
        }

        const currentField = new Field({ gameType: isSpreadDamage ? 'Doubles' : 'Singles', ...realFieldOptions });

        const result = calculate(activeGen, attacker, defender, move, currentField);
        return applyChampionsDefenderAbility(result, defenderConfig.ability, move);
    }
}
