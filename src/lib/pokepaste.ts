import { UserPokemonConfig, PokemonStats } from '@/types';
import { t, toEnglish } from '@/core/translator';
import {
    M_A_LEGAL_TOOL_ITEMS, M_A_LEGAL_BERRY_ITEMS, M_A_RESIST_BERRY_ITEMS, MEGA_STONE_PLACEHOLDER,
} from '@/components/damageCalc/constants';
import { MA_POKEMON_DATABASE } from '@/data/ma_pokemon_database';

// --- M-A item sanitization ---
// Allow-list spans the FULL Regulation M-A legal item set (not the dropdown
// subset, which is filtered for damage-relevance). Anything not in here and
// not a mega stone gets dropped to '' on import.
const M_A_ALLOWED_ITEMS: Set<string> = new Set([
    '',
    ...M_A_LEGAL_TOOL_ITEMS,
    ...M_A_LEGAL_BERRY_ITEMS,
    ...M_A_RESIST_BERRY_ITEMS,
    MEGA_STONE_PLACEHOLDER,
]);

// Items ending in "ite" / "ite X" / "ite Y" that are NOT mega stones. Add more
// exceptions here if new stat-boosting items with the same suffix show up.
const NON_MEGA_ITE_ITEMS: Set<string> = new Set(['Eviolite']);

// Normalize full-width X/Y/Z (used in official Japanese Mega Stone names)
// to half-width so suffix-matching works uniformly.
function normalizeFullWidth(s: string): string {
    return s.replace(/[Ｘｘ]/g, 'X').replace(/[Ｙｙ]/g, 'Y').replace(/[Ｚｚ]/g, 'Z');
}

function isMegaStone(item: string): boolean {
    if (!item) return false;
    const norm = normalizeFullWidth(item);
    if (NON_MEGA_ITE_ITEMS.has(norm)) return false;
    // English mega stones: end with "ite", "ite X", "ite Y", or "ite Z"
    if (norm.endsWith('ite') || /ite [XYZ]$/.test(norm)) return true;
    // Japanese mega stones: end with "ナイト" (optionally followed by X/Y/Z)
    // Covers Champions-new megas whose Japanese names aren't in the translator yet.
    if (/ナイト[XYZ]?$/.test(norm)) return true;
    return false;
}

// Stone → mega-evolved species. Generated from @smogon/calc 0.11.0 item.megaStone
// metadata. Each stone resolves to a single mega form except gendered/form-locked
// cases (Meowstic-M / Meowstic-F use the same stone) — those are handled inline
// when the user's base species is known.
const STONE_TO_MEGA: Record<string, string> = {
    'Abomasite': 'Abomasnow-Mega',
    'Absolite': 'Absol-Mega',
    'Absolite Z': 'Absol-Mega-Z',
    'Aerodactylite': 'Aerodactyl-Mega',
    'Aggronite': 'Aggron-Mega',
    'Alakazite': 'Alakazam-Mega',
    'Altarianite': 'Altaria-Mega',
    'Ampharosite': 'Ampharos-Mega',
    'Audinite': 'Audino-Mega',
    'Banettite': 'Banette-Mega',
    'Beedrillite': 'Beedrill-Mega',
    'Blastoisinite': 'Blastoise-Mega',
    'Blazikenite': 'Blaziken-Mega',
    'Cameruptite': 'Camerupt-Mega',
    'Chandelurite': 'Chandelure-Mega',
    'Charizardite X': 'Charizard-Mega-X',
    'Charizardite Y': 'Charizard-Mega-Y',
    'Chesnaughtite': 'Chesnaught-Mega',
    'Chimechite': 'Chimecho-Mega',
    'Clefablite': 'Clefable-Mega',
    'Crabominite': 'Crabominable-Mega',
    'Delphoxite': 'Delphox-Mega',
    'Diancite': 'Diancie-Mega',
    'Dragoninite': 'Dragonite-Mega',
    'Drampanite': 'Drampa-Mega',
    'Emboarite': 'Emboar-Mega',
    'Excadrite': 'Excadrill-Mega',
    'Feraligite': 'Feraligatr-Mega',
    'Floettite': 'Floette-Mega',
    'Froslassite': 'Froslass-Mega',
    'Galladite': 'Gallade-Mega',
    'Garchompite': 'Garchomp-Mega',
    'Garchompite Z': 'Garchomp-Mega-Z',
    'Gardevoirite': 'Gardevoir-Mega',
    'Gengarite': 'Gengar-Mega',
    'Glalitite': 'Glalie-Mega',
    'Glimmoranite': 'Glimmora-Mega',
    'Golurkite': 'Golurk-Mega',
    'Greninjite': 'Greninja-Mega',
    'Gyaradosite': 'Gyarados-Mega',
    'Golisopite': 'Golisopod-Mega',
    'Hawluchanite': 'Hawlucha-Mega',
    'Heracronite': 'Heracross-Mega',
    'Houndoominite': 'Houndoom-Mega',
    'Kangaskhanite': 'Kangaskhan-Mega',
    'Latiasite': 'Latias-Mega',
    'Latiosite': 'Latios-Mega',
    'Lopunnite': 'Lopunny-Mega',
    'Lucarionite': 'Lucario-Mega',
    'Lucarionite Z': 'Lucario-Mega-Z',
    'Manectite': 'Manectric-Mega',
    'Mawilite': 'Mawile-Mega',
    'Medichamite': 'Medicham-Mega',
    'Meganiumite': 'Meganium-Mega',
    'Metagrossite': 'Metagross-Mega',
    'Mewtwonite X': 'Mewtwo-Mega-X',
    'Mewtwonite Y': 'Mewtwo-Mega-Y',
    'Pidgeotite': 'Pidgeot-Mega',
    'Pinsirite': 'Pinsir-Mega',
    'Sablenite': 'Sableye-Mega',
    'Salamencite': 'Salamence-Mega',
    'Sceptilite': 'Sceptile-Mega',
    'Scizorite': 'Scizor-Mega',
    'Scovillainite': 'Scovillain-Mega',
    'Sharpedonite': 'Sharpedo-Mega',
    'Skarmorite': 'Skarmory-Mega',
    'Slowbronite': 'Slowbro-Mega',
    'Starminite': 'Starmie-Mega',
    'Steelixite': 'Steelix-Mega',
    'Swampertite': 'Swampert-Mega',
    'Tyranitarite': 'Tyranitar-Mega',
    'Venusaurite': 'Venusaur-Mega',
    'Victreebelite': 'Victreebel-Mega',
    'Baxcalibrite': 'Baxcalibur-Mega',
};

function megaSpeciesForStone(stone: string, baseSpecies: string): string | null {
    const norm = normalizeFullWidth(stone);

    // Direct English stone lookup (covers most cases including Champions-new megas)
    if (STONE_TO_MEGA[norm]) {
        const candidate = STONE_TO_MEGA[norm];
        if (MA_POKEMON_DATABASE[candidate]) return candidate;
    }

    // Species-based fallback. Used when the user paste has a Japanese stone name
    // that doesn't translate (e.g. Champions-new mega stones written as ナイト
    // suffix forms). We trust the species + the X/Y suffix on the item string
    // for the few X/Y-locked mega lines.
    if (baseSpecies === 'Charizard') {
        if (norm.endsWith('X')) return 'Charizard-Mega-X';
        if (norm.endsWith('Y')) return 'Charizard-Mega-Y';
    }
    if (baseSpecies === 'Mewtwo') {
        if (norm.endsWith('X')) return 'Mewtwo-Mega-X';
        if (norm.endsWith('Y')) return 'Mewtwo-Mega-Y';
    }
    if (baseSpecies === 'Meowstic-F') return 'Meowstic-F-Mega';
    if (baseSpecies === 'Meowstic') return 'Meowstic-M-Mega';
    if (baseSpecies === 'Floette' || baseSpecies === 'Floette-Eternal') return 'Floette-Mega';

    // Z Mega Stones resolve to the Z form before the standard Mega fallback.
    if (norm.endsWith('Z')) {
        const zCandidate = `${baseSpecies}-Mega-Z`;
        if (MA_POKEMON_DATABASE[zCandidate]) return zCandidate;
    }

    // Generic: try `${species}-Mega` and check the Champions roster.
    const candidate = `${baseSpecies}-Mega`;
    if (MA_POKEMON_DATABASE[candidate]) return candidate;
    return null;
}

/**
 * Map an imported item string to its M-A legal form.
 * - Empty → empty (no change)
 * - Mega stone → MEGA_STONE_PLACEHOLDER ("Mega Stone"), original stone returned
 *   in `originalStone` so the caller can spawn the corresponding mega variant
 * - M-A allowed item → as-is
 * - Otherwise → '' with the original flagged as dropped
 */
function sanitizeItemForMA(item: string): {
    item: string;
    droppedFrom?: string;
    originalStone?: string;
} {
    if (!item) return { item: '' };
    if (isMegaStone(item)) return { item: MEGA_STONE_PLACEHOLDER, originalStone: item };
    if (M_A_ALLOWED_ITEMS.has(item)) return { item };
    return { item: '', droppedFrom: item };
}

/**
 * Validate an imported ability against the species' actual M-A ability list.
 * If the species isn't in the M-A roster we can't validate and pass it through.
 * If the ability isn't a legal one for that species, fall back to the primary
 * (first) ability and flag the original so the caller can warn the user.
 *
 * Terapagos aliases its default form to Terapagos-Terastal in the M-A database.
 */
function sanitizeAbilityForMA(
    species: string,
    ability: string,
): { ability: string; droppedFrom?: string } {
    const key = species === 'Terapagos' ? 'Terapagos-Terastal' : species;
    const entry = MA_POKEMON_DATABASE[key];
    if (!entry || entry.abilities.length === 0) return { ability };
    if (entry.abilities.includes(ability)) return { ability };
    return { ability: entry.abilities[0], droppedFrom: ability };
}

/**
 * Parse a single Pokemon from PokePaste format (Showdown format)
 * Supports both English and Japanese input
 *
 * Example format:
 * Incineroar @ Assault Vest
 * Ability: Intimidate
 * Level: 50
 * Tera Type: Grass
 * EVs: 252 HP / 4 Atk / 252 SpD
 * Adamant Nature
 * - Fake Out
 * - Flare Blitz
 * - Knock Off
 * - Parting Shot
 */
export function parsePokePaste(text: string): UserPokemonConfig | null {
    try {
        const lines = text.trim().split('\n').map(l => l.trim()).filter(l => l);
        if (lines.length === 0) return null;

        // Line 1: Species @ Item
        const firstLine = lines[0];
        let species = '';
        let item = '';

        if (firstLine.includes(' @ ')) {
            const parts = firstLine.split(' @ ');
            species = toEnglish(parts[0].trim());
            item = toEnglish(parts[1].trim());
        } else {
            species = toEnglish(firstLine.trim());
        }

        // Remove gender indicators (M) or (F) from species name
        // e.g., "Incineroar (F)" -> "Incineroar"
        species = species.replace(/\s*\([MF]\)$/, '').trim();

        // Default values
        let level = 50;
        let nature = 'Serious' as any;
        let ability = '' as any;
        let teraType = undefined as any;
        const evs: PokemonStats = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
        const ivs: PokemonStats = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 };
        const moves: string[] = [];

        // Parse subsequent lines
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i];

            // Ability
            if (line.startsWith('Ability:') || line.startsWith('特性:')) {
                ability = toEnglish(line.split(':')[1].trim());
            }
            // Level
            else if (line.startsWith('Level:') || line.startsWith('レベル:')) {
                level = parseInt(line.split(':')[1].trim()) || 50;
            }
            // Tera Type
            else if (line.startsWith('Tera Type:') || line.startsWith('テラスタイプ:')) {
                teraType = toEnglish(line.split(':')[1].trim());
            }
            // EVs / SPs / VPs (Champions: convert old EV values to SP on import)
            // Pokemon Champions uses VP (Value Points) which share the same 0-32 range
            // as SP in this calculator, so they're parsed identically. Values >32 are
            // treated as legacy SV EVs and divided by 8.
            else if (line.startsWith('EVs:') || line.startsWith('努力値:')
                  || line.startsWith('SPs:') || line.startsWith('SP:')
                  || line.startsWith('VPs:') || line.startsWith('VP:')
                  || line.startsWith('VP値:')) {
                const evString = line.split(':')[1].trim();
                const rawEvs: PokemonStats = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
                parseEVs(evString, rawEvs);
                // If values look like old EVs (>32), convert to SP; otherwise use as-is (already SP/VP)
                const isOldEV = Object.values(rawEvs).some(v => v > 32);
                if (isOldEV) {
                    (Object.keys(rawEvs) as (keyof PokemonStats)[]).forEach(k => {
                        evs[k] = Math.min(32, Math.round((rawEvs[k] as number) / 8));
                    });
                } else {
                    Object.assign(evs, rawEvs);
                }
            }
            // IVs — In Champions IVs are always 31, but some tools write SP
            // values under the "IVs:" label. If any value is outside the
            // standard {0, 31} IV set, treat the whole line as SP values.
            else if (line.startsWith('IVs:') || line.startsWith('個体値:')) {
                const ivString = line.split(':')[1].trim();
                const rawIvs: PokemonStats = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
                parseEVs(ivString, rawIvs);
                const vals = Object.values(rawIvs);
                const looksLikeSP = vals.some(v => v > 0 && v !== 31);
                if (looksLikeSP) {
                    Object.assign(evs, rawIvs);
                }
            }
            // Nature
            else if (line.includes('Nature') || line.includes('性格')) {
                nature = toEnglish(line.replace(/Nature|性格/g, '').trim()) as any;
            }
            // Moves
            else if (line.startsWith('-') || line.startsWith('−') || line.startsWith('–')) {
                const move = toEnglish(line.substring(1).trim());
                if (move) moves.push(move);
            }
        }

        // Pad moves to 4
        while (moves.length < 4) moves.push('');

        if (!species || !ability) {
            return null;
        }

        return {
            species,
            level,
            nature,
            ability,
            item: item || '',
            evs,
            ivs,
            moves,
            teraType,
            ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        };
    } catch (error) {
        console.error('Failed to parse PokePaste:', error);
        return null;
    }
}

/**
 * Parse EVs/IVs string like "252 HP / 4 Atk / 252 SpD"
 */
function parseEVs(evString: string, target: PokemonStats) {
    const parts = evString.split('/').map(p => p.trim());

    for (const part of parts) {
        const match = part.match(/(\d+)\s*(.+)/);
        if (match) {
            const value = parseInt(match[1]);
            const stat = toEnglish(match[2].trim()).toLowerCase();

            if (stat.includes('hp')) target.hp = value;
            else if (stat.includes('atk') || stat.includes('attack') || stat === 'a') target.atk = value;
            else if (stat.includes('def') || stat.includes('defense') || stat === 'b') target.def = value;
            else if (stat.includes('spa') || stat.includes('special attack') || stat === 'c') target.spa = value;
            else if (stat.includes('spd') || stat.includes('special defense') || stat === 'd') target.spd = value;
            else if (stat.includes('spe') || stat.includes('speed') || stat === 's') target.spe = value;
        }
    }
}

/**
 * Parse multiple Pokemon from a PokePaste text (separated by blank lines).
 * Items and abilities are sanitized against the M-A roster:
 *   - Mega stones collapse to the "Mega Stone" placeholder
 *   - Non-M-A items are cleared to '' and returned in `droppedItems`
 *   - Illegal abilities (ones the species doesn't actually have in the M-A
 *     database) fall back to the species' primary ability and are returned
 *     in `droppedAbilities` so the caller can warn the user.
 *
 * If a held mega stone resolves to a mega form that exists in the M-A roster,
 * an additional mega-evolved variant is appended to `configs` automatically.
 * The mega variant inherits everything (SP/moves/nature/teraType) from the
 * base form except the ability, which is set to the mega form's primary
 * ability from the M-A database. Spawned megas are reported in `addedMegas`.
 */
export function parseMultiplePokePaste(text: string): {
    configs: UserPokemonConfig[];
    droppedItems: { species: string; item: string }[];
    droppedAbilities: { species: string; ability: string; replacedWith: string }[];
    addedMegas: { baseSpecies: string; megaSpecies: string }[];
} {
    const blocks = text.split(/\n\s*\n/).filter(b => b.trim());
    const configs: UserPokemonConfig[] = [];
    const droppedItems: { species: string; item: string }[] = [];
    const droppedAbilities: { species: string; ability: string; replacedWith: string }[] = [];
    const addedMegas: { baseSpecies: string; megaSpecies: string }[] = [];

    for (const block of blocks) {
        const config = parsePokePaste(block);
        if (!config) continue;

        const itemResult = sanitizeItemForMA(config.item);
        if (itemResult.droppedFrom) {
            droppedItems.push({ species: config.species, item: itemResult.droppedFrom });
        }

        const abilityResult = sanitizeAbilityForMA(config.species, config.ability);
        if (abilityResult.droppedFrom) {
            droppedAbilities.push({
                species: config.species,
                ability: abilityResult.droppedFrom,
                replacedWith: abilityResult.ability,
            });
        }

        const baseConfig: UserPokemonConfig = {
            ...config,
            item: itemResult.item,
            ability: abilityResult.ability,
        };
        configs.push(baseConfig);

        // If the original held item was a mega stone, also push the mega form.
        // Skip if the base species is already a mega form (avoid duplicate spawns
        // when the user pastes the mega species directly).
        // Only spawn when the resolved mega is actually in the M-A roster —
        // otherwise it'd be an opponent the user can't even calculate.
        const baseIsMega = /-Mega(-[XYZ])?$/.test(config.species);
        if (itemResult.originalStone && !baseIsMega) {
            const megaSpecies = megaSpeciesForStone(itemResult.originalStone, config.species);
            if (megaSpecies && MA_POKEMON_DATABASE[megaSpecies] && megaSpecies !== config.species) {
                const megaEntry = MA_POKEMON_DATABASE[megaSpecies];
                const megaAbility = megaEntry.abilities[0] ?? baseConfig.ability;
                configs.push({
                    ...baseConfig,
                    species: megaSpecies,
                    ability: megaAbility,
                });
                addedMegas.push({ baseSpecies: config.species, megaSpecies });
            }
        }
    }

    return { configs, droppedItems, droppedAbilities, addedMegas };
}

/**
 * Format a Pokemon config to PokePaste format
 * @param config Pokemon configuration
 * @param language 'en' for English, 'ja' for Japanese
 */
export function formatToPokePaste(config: UserPokemonConfig, language: 'en' | 'ja' = 'en'): string {
    const translate = language === 'ja' ? t : (s: string) => s;

    const lines: string[] = [];

    // Line 1: Species @ Item
    const speciesName = translate(config.species);
    const itemName = config.item ? translate(config.item) : '';
    lines.push(itemName ? `${speciesName} @ ${itemName}` : speciesName);

    // Ability
    if (config.ability) {
        lines.push(`${language === 'ja' ? '特性' : 'Ability'}: ${translate(config.ability)}`);
    }

    // Level (only if not 50)
    if (config.level && config.level !== 50) {
        lines.push(`${language === 'ja' ? 'レベル' : 'Level'}: ${config.level}`);
    }

    // Tera Type
    if (config.teraType) {
        lines.push(`${language === 'ja' ? 'テラスタイプ' : 'Tera Type'}: ${translate(config.teraType)}`);
    }

    // SPs (Champions format) — also export as EVs (×8) for Smogon/external tool compatibility
    const spParts: string[] = [];
    if (config.evs.hp > 0) spParts.push(`${config.evs.hp} ${translate('HP')}`);
    if (config.evs.atk > 0) spParts.push(`${config.evs.atk} ${translate('Atk')}`);
    if (config.evs.def > 0) spParts.push(`${config.evs.def} ${translate('Def')}`);
    if (config.evs.spa > 0) spParts.push(`${config.evs.spa} ${translate('SpA')}`);
    if (config.evs.spd > 0) spParts.push(`${config.evs.spd} ${translate('SpD')}`);
    if (config.evs.spe > 0) spParts.push(`${config.evs.spe} ${translate('Spe')}`);

    if (spParts.length > 0) {
        // Use "SPs" label for Champions format
        lines.push(`${language === 'ja' ? 'SP' : 'SPs'}: ${spParts.join(' / ')}`);
    }
    // IVs: always 31 in Champions, omit from output

    // Nature
    if (config.nature) {
        lines.push(`${translate(config.nature)} ${language === 'ja' ? '性格' : 'Nature'}`);
    }

    // Moves
    for (const move of config.moves) {
        if (move) {
            lines.push(`- ${translate(move)}`);
        }
    }

    return lines.join('\n');
}

/**
 * Format multiple Pokemon to PokePaste format (separated by blank lines)
 */
export function formatMultipleToPokePaste(configs: UserPokemonConfig[], language: 'en' | 'ja' = 'en'): string {
    return configs.map(c => formatToPokePaste(c, language)).join('\n\n');
}
