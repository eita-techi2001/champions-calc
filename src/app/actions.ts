'use server';

import fs from 'fs';
import path from 'path';
import { calculateDamageForConfig } from '@/lib/logic';
import { UserPokemonConfig, PokemonStats, GlobalFieldState, CalculationSettings } from '@/types';
import { Generations } from '@smogon/calc';

const DATA_DIR = path.join(process.cwd(), 'src/data');
const gen = Generations.get(9);

// Module-level cache for JSON files (read once, reuse across requests)
const jsonCache = new Map<string, any>();

function readJson<T>(filePath: string): T | null {
    const cached = jsonCache.get(filePath);
    if (cached !== undefined) return cached as T;
    if (!fs.existsSync(filePath)) { jsonCache.set(filePath, null); return null; }
    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
        jsonCache.set(filePath, data);
        return data;
    } catch {
        jsonCache.set(filePath, null);
        return null;
    }
}

// Module-level cache for the full sorted move list (built once per process)
let allMovesCache: string[] | null = null;

// NEW: Get all moves from Gen 9
export async function getAllMoves(): Promise<string[]> {
    if (allMovesCache) return allMovesCache;
    try {
        const moves: string[] = [];
        for (const move of gen.moves) {
            moves.push(move.name);
        }
        allMovesCache = sortMovesChampionsOrder(moves);
        return allMovesCache;
    } catch (e) {
        console.error('Error getting moves:', e);
        return [];
    }
}

// Helper to normalize species names
const toID = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// --- Move sort order (Pokemon Champions style) ---
// Sort by: type → category (Physical → Special → Status) → base power (desc) → name (asc).
// Type order follows the standard Pokemon type table.
const TYPE_ORDER: Record<string, number> = {
    Normal: 0, Fire: 1, Water: 2, Electric: 3, Grass: 4, Ice: 5,
    Fighting: 6, Poison: 7, Ground: 8, Flying: 9, Psychic: 10, Bug: 11,
    Rock: 12, Ghost: 13, Dragon: 14, Dark: 15, Steel: 16, Fairy: 17,
};
const CATEGORY_ORDER: Record<string, number> = {
    Physical: 0, Special: 1, Status: 2,
};

// Cache sorted learnsets per species
const learnsetCache = new Map<string, string[]>();

function sortMovesChampionsOrder(moveNames: string[]): string[] {
    type Entry = { name: string; type: number; category: number; bp: number };
    const entries: Entry[] = moveNames.map(name => {
        const m = gen.moves.get(toID(name) as any);
        const type = m && (m as any).type ? TYPE_ORDER[(m as any).type as string] ?? 99 : 99;
        const category = m && (m as any).category ? CATEGORY_ORDER[(m as any).category as string] ?? 99 : 99;
        // Status moves report basePower 0; treat undefined as 0 too.
        const bp = (m as any)?.basePower ?? 0;
        return { name, type, category, bp };
    });
    entries.sort((a, b) => {
        if (a.type !== b.type) return a.type - b.type;
        if (a.category !== b.category) return a.category - b.category;
        if (a.bp !== b.bp) return b.bp - a.bp; // higher BP first
        return a.name.localeCompare(b.name);
    });
    return entries.map(e => e.name);
}

// NEW: Get learnset for a species


export async function getLearnset(species: string): Promise<string[]> {
    const cacheKey = `learnset:${species}`;
    const cached = learnsetCache.get(cacheKey);
    if (cached) return cached;

    try {
        const learnsets = readJson<Record<string, any>>(path.join(DATA_DIR, 'learnsets.json'));
        if (!learnsets) return [];
        const id = toID(species);

        let data = learnsets[id];
        if (!data) {
            const baseId = toID(species.replace(/-Mega.*$/i, ''));
            if (baseId !== id) data = learnsets[baseId];
        }
        if (!data || !data.learnset) return [];

        const moveIds = Object.keys(data.learnset);
        const moveNames = moveIds.map(id => {
            const m = gen.moves.get(id as any);
            return m ? m.name : id;
        }).filter((m): m is string => !!m);

        const sorted = sortMovesChampionsOrder(moveNames);
        learnsetCache.set(cacheKey, sorted);
        return sorted;
    } catch (e) {
        console.error('Error fetching learnset:', e);
        return [];
    }
}


// NEW: Calculate using custom config from client

// --- M-C (Pokemon Champions) data lookups ---
// Restrict species/stats/abilities/types to the current Champions roster when activeRule === 'mega'.
// Learnsets still come from Showdown's learnsets.json via getLearnset() (mega forms fall back
// to their base species, matching the user's stated precision requirement).

export async function getMaAllSpecies() {
    try {
        const { MA_POKEMON_DATABASE } = await import('@/data/ma_pokemon_database');
        return { success: true, data: Object.keys(MA_POKEMON_DATABASE) };
    } catch (e) {
        return { success: false, error: String(e) };
    }
}

// Champions-specific learnset (scraped from pokebase.app). Falls back to empty
// array if the species isn't in the M-A roster, so the caller can decide what
// to do (typically: use the generic Showdown learnset from getLearnset).
//
// User rule: Mega forms in the M-A roster always inherit their pre-mega base
// form's moves. So Charizard-Mega-X uses Charizard's moves, etc. Floette-Mega
// is a special case — the M-A roster only has the Eternal Flower form.
function megaBaseForm(species: string): string | null {
    if (species === 'Floette-Mega') return 'Floette-Eternal';
    if (species === 'Meowstic-M-Mega') return 'Meowstic';
    const letterMatch = species.match(/^(.+)-Mega-[XYZ]$/);
    if (letterMatch) return letterMatch[1];
    const megaMatch = species.match(/^(.+)-Mega$/);
    if (megaMatch) return megaMatch[1];
    return null;
}

export async function getMaLearnset(species: string): Promise<string[]> {
    const cacheKey = `ma:${species}`;
    const cached = learnsetCache.get(cacheKey);
    if (cached) return cached;

    try {
        const learnsets = readJson<Record<string, string[]>>(
            path.join(DATA_DIR, 'ma_learnsets.json')
        );
        if (!learnsets) return [];
        let key = species === 'Terapagos' ? 'Terapagos-Terastal' : species;
        const baseKey = megaBaseForm(key);
        if (baseKey && learnsets[baseKey]) key = baseKey;
        const moves = learnsets[key];
        if (!moves) return [];
        const sorted = sortMovesChampionsOrder(moves);
        learnsetCache.set(cacheKey, sorted);
        return sorted;
    } catch (e) {
        console.error('Error fetching M-A learnset:', e);
        return [];
    }
}

export async function getMaPokemonData(species: string) {
    try {
        const { MA_POKEMON_DATABASE } = await import('@/data/ma_pokemon_database');
        // Terapagos → Terapagos-Terastal (parity with getPokemonData)
        const key = species === 'Terapagos' ? 'Terapagos-Terastal' : species;
        const entry = MA_POKEMON_DATABASE[key];
        if (!entry) return { success: false, error: `Not in M-C roster: ${species}` };
        // Convert abilities array to the object shape getPokemonData returns ({0, 1, H, S})
        const abilitiesObj: Record<string, string> = {};
        entry.abilities.forEach((a, i) => {
            abilitiesObj[i === 0 ? '0' : i === 1 ? '1' : i === 2 ? 'H' : 'S'] = a;
        });
        return {
            success: true,
            data: {
                species: entry.species,
                baseStats: entry.baseStats,
                abilities: abilitiesObj,
                types: entry.types,
            },
        };
    } catch (e) {
        return { success: false, error: String(e) };
    }
}

// Get default opponents list for client-side management
export async function getMetaOpponents() {
    const { MetaPokemons } = await import('@/data/meta_pokemons');
    // We attach an ID to them for client-side tracking if needed, or rely on index/species
    return { success: true, data: MetaPokemons };
}

// Get Mega Evolution opponents for the メガシンカ box
export async function getMegaOpponents() {
    const { MegaDefinitions } = await import('@/data/mega_definitions');
    return { success: true, data: MegaDefinitions };
}

// Get Z-rule opponents
export async function getZOpponents() {
    const { ZDefinitions } = await import('@/data/z_definitions');
    return { success: true, data: ZDefinitions };
}

// Get Dynamax-rule opponents
export async function getDynamaxOpponents() {
    const { DynamaxDefinitions } = await import('@/data/dynamax_definitions');
    return { success: true, data: DynamaxDefinitions };
}

// Get ALL species for search
export async function getAllSpecies() {
    try {
        const { MEGA_SPECIES_LIST } = await import('@/data/mega_evolutions');

        const data = readJson<any[]>(path.join(DATA_DIR, 'pokedex_multilang.json'));
        if (data) {
            const base: string[] = data.map((d: any) => d.name.english);
            return { success: true, data: [...base, ...MEGA_SPECIES_LIST] };
        }

        // Fallback if file missing
        const { Generations } = await import('@smogon/calc');
        const gen = Generations.get(9);
        const speciesList: string[] = [];
        for (const s of gen.species) {
            speciesList.push(s.name);
        }
        speciesList.sort();
        return { success: true, data: [...speciesList, ...MEGA_SPECIES_LIST] };
    } catch (e) {
        return { success: false, error: String(e) };
    }
}

export async function calculateCustom(config: UserPokemonConfig, globalField?: GlobalFieldState, explicitOpponents?: UserPokemonConfig[], settings?: CalculationSettings) {
    try {
        // Fix Terapagos: Force Terastal Form for calculation
        if (config.species === 'Terapagos') {
            config = { ...config, species: 'Terapagos-Terastal' };
            if (config.ability === 'Tera Shift' || config.ability === 'テラスチェンジ') {
                config.ability = 'Tera Shell';
            }
        }

        // If explicitOpponents is provided, we use it directly (it contains defaults + customs)
        // logic.ts needs to know this.
        const results = await calculateDamageForConfig(config, globalField, explicitOpponents, settings);
        return { success: true, data: results };
    } catch (e) {
        console.error('[SERVER] Error calculating custom damage:', e);
        // Log the full error with stack trace
        if (e instanceof Error) {
            console.error('[SERVER] Error stack:', e.stack);
        }
        return { success: false, error: String(e) };
    }
}

// Built once per process — translation dicts are static
let translationCache: { pokemon: Record<string, string>, moves: Record<string, string>, abilities: Record<string, string> } | null = null;

// NEW: Get full translation dictionary
export async function getTranslationData(): Promise<{ pokemon: Record<string, string>, moves: Record<string, string>, abilities: Record<string, string> }> {
    if (translationCache) return translationCache;
    try {
        const moves: Record<string, string> = {};
        const pokemon: Record<string, string> = {};
        const abilities: Record<string, string> = {};

        const movesData = readJson<any[]>(path.join(DATA_DIR, 'moves_multilang.json'));
        if (movesData) {
            for (const m of movesData) {
                if (m.ename && m.jname) moves[m.ename] = m.jname;
            }
        }

        const monsData = readJson<any[]>(path.join(DATA_DIR, 'pokedex_multilang.json'));
        if (monsData) {
            for (const p of monsData) {
                if (p.name?.english && p.name?.japanese) pokemon[p.name.english] = p.name.japanese;
            }
        }

        const abilsData = readJson<any[]>(path.join(DATA_DIR, 'abilities_multilang.json'));
        if (abilsData) {
            for (const a of abilsData) {
                if (a.english && a.japanese) abilities[a.english] = a.japanese;
            }
        }

        translationCache = { moves, pokemon, abilities };
        return translationCache;
    } catch (e) {
        console.error('Error fetching translations:', e);
        return { moves: {}, pokemon: {}, abilities: {} };
    }
}

export async function getPokemonData(species: string) {
    try {
        // Alias Terapagos -> Terapagos-Terastal (User Request)
        if (species === 'Terapagos') {
            species = 'Terapagos-Terastal';
        }

        // Use local full data first
        const fullData = readJson<Record<string, any>>(path.join(DATA_DIR, 'pokemon_data_full.json'));
        if (fullData) {
            const data = fullData[species];
            if (data) {
                return {
                    success: true,
                    data: {
                        species: species,
                        baseStats: data.baseStats,
                        abilities: data.abilities,
                        types: data.types
                    }
                };
            }
        }

        // Fallback to @smogon/calc behavior (Original Logic) if local file missing or species not found
        const { Generations, Pokemon } = await import('@smogon/calc');
        const gen = Generations.get(9);
        const p = new Pokemon(gen, species);
        return {
            success: true,
            data: {
                species: p.species.name,
                baseStats: (p.species as any).bs || (p.species as any).baseStats,
                abilities: p.species.abilities,
                types: p.types
            }
        };
    } catch (e) {
        return { success: false, error: String(e) };
    }
}
