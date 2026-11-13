import { BoxesState, PokemonBox, MetaPokemonVariant, BattleRule, UserPokemonConfig } from '@/types';
import { MetaTop50 } from '@/data/meta_top50';
import { MegaBattle } from '@/data/mega_battle';
import { expandAbilityVariants } from '@/lib/opponentVariants';

const STORAGE_KEY = 'pokemon-damage-calc-boxes';
const STORAGE_VERSION = 1;
const USER_DEFAULT_PREFIX = 'pkd-';

// Legacy/reference entries can omit the metadata assigned to saved opponents.
type StoredOpponent = MetaPokemonVariant
    & Pick<UserPokemonConfig, 'level' | 'ivs' | 'ranks'>
    & { id?: string; groupId?: string };

export interface UserDefaultEntry {
    species: string;
    ability: string;
    nature: string;
    item: string;
    evs: { hp: number; atk: number; def: number; spa: number; spd: number; spe: number };
    moves: string[];
    teraType?: string;
}

export function loadUserDefault(species: string): UserDefaultEntry | null {
    try {
        if (typeof window === 'undefined') return null;
        const stored = localStorage.getItem(USER_DEFAULT_PREFIX + species);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

export function saveUserDefault(species: string, entry: UserDefaultEntry): void {
    try {
        if (typeof window === 'undefined') return;
        localStorage.setItem(USER_DEFAULT_PREFIX + species, JSON.stringify(entry));
    } catch (error) {
        console.error('Failed to save user default:', error);
    }
}

/**
 * Load boxes from localStorage
 * Returns null if no data exists
 */
export function loadBoxes(): BoxesState | null {
    try {
        if (typeof window === 'undefined') return null;

        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return null;

        const data = JSON.parse(stored);
        if (data.version !== STORAGE_VERSION) {
            // Version mismatch - could implement migration here
            return null;
        }

        return data.state as BoxesState;
    } catch (error) {
        console.error('Failed to load boxes from localStorage:', error);
        return null;
    }
}

/**
 * Save boxes to localStorage
 */
export function saveBoxes(state: BoxesState): void {
    try {
        if (typeof window === 'undefined') return;

        const data = {
            version: STORAGE_VERSION,
            state,
            savedAt: Date.now(),
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error('Failed to save boxes to localStorage:', error);
        // Check if quota exceeded
        if (error instanceof DOMException && error.name === 'QuotaExceededError') {
            alert('保存容量が上限に達しました。古いBoxを削除してください。');
        }
    }
}

/**
 * Get the active box from state
 */
export function getActiveBox(state: BoxesState): PokemonBox | null {
    return state.boxes.find(b => b.id === state.activeBoxId) || null;
}

/**
 * Create a new empty box
 */
export function createBox(name: string, rule?: BattleRule): PokemonBox {
    return {
        id: `box-${Date.now()}`,
        name,
        opponents: [],
        excludedIds: [],
        isDefault: false,
        createdAt: Date.now(),
        rule,
    };
}

/**
 * System box definitions: id → { name, idPrefix, rule }
 */
const SYSTEM_BOXES: { id: string; name: string; idPrefix: string; rule: BattleRule }[] = [
    // 'default' box holds the complete M-C roster (346 forms). Its internal rule is
    // 'mega' so Champions item restrictions and database lookups apply.
    { id: 'default',        name: 'M-Cルール全種類',  idPrefix: 'default-meta-',  rule: 'mega' },
    // Legacy boxes — kept internally so user data isn't lost, but hidden in the UI.
    { id: 'mega',           name: '相手チームのリスト', idPrefix: 'mega-meta-',     rule: 'tera' },
    { id: 'z-default',      name: 'Z技ルール上位',    idPrefix: 'z-meta-',        rule: 'z' },
    { id: 'dynamax-default',name: 'ダイマルール上位', idPrefix: 'dynamax-meta-',  rule: 'dynamax' },
];

function createSystemBox(id: string, name: string, opponents: MetaPokemonVariant[], rule: BattleRule): PokemonBox {
    return { id, name, opponents, excludedIds: [], isDefault: true, createdAt: Date.now(), rule };
}

/**
 * Create sample opponents for the starter box (お試しチーム).
 * Applies AbilityBranches so variant pokemon (Intimidate, weather setters etc.)
 * get proper (発動)/(未発動) entries with groupIds.
 */
function createStarterOpponents(): StoredOpponent[] {
    const bases: MetaPokemonVariant[] = [
        {
            species: 'Garchomp',
            item: '',
            nature: 'Jolly',
            ability: 'Rough Skin',
            evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
            moves: ['Dragon Claw', 'Earthquake', 'Stomping Tantrum', 'Rock Slide'],
        },
        {
            species: 'Incineroar',
            item: '',
            nature: 'Impish',
            ability: 'Intimidate',
            evs: { hp: 32, atk: 0, def: 20, spa: 0, spd: 14, spe: 0 },
            moves: ['Flare Blitz', 'Darkest Lariat'],
        },
        {
            species: 'Charizard-Mega-Y',
            item: '',
            nature: 'Timid',
            ability: 'Drought',
            evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
            moves: ['Heat Wave', 'Weather Ball', 'Solar Beam', 'Air Slash'],
        },
        {
            species: 'Froslass-Mega',
            item: '',
            nature: 'Timid',
            ability: 'Snow Warning',
            evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
            moves: ['Blizzard', 'Shadow Ball', 'Ice Beam'],
        },
    ];

    const opponents: StoredOpponent[] = [];
    let ts = Date.now();
    for (const base of bases) {
        const groupId = `group-starter-${ts}`;
        const branches = expandAbilityVariants(base);
        branches.forEach((branch, idx) => {
            const suffix = branches.length > 1 ? `-${idx}` : '';
            opponents.push({ ...branch, id: `starter-${ts}${suffix}`, groupId });
        });
        ts++;
    }
    return opponents;
}

/**
 * Seed the MC仮想敵 team box from src/data/meta_top50.ts.
 * One icon is shown per set, while calculation variants share a groupId.
 */
function createTop50Opponents(): StoredOpponent[] {
    return MetaTop50.flatMap((m, idx) => {
        const branches = expandAbilityVariants(m);
        const groupId = `top50-group-${idx}`;
        return branches.map((branch, branchIdx) => ({
            ...branch,
            id: branches.length > 1 ? `top50-meta-${idx}-${branchIdx}` : `top50-meta-${idx}`,
            groupId,
            level: 50,
            ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
            ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        }));
    });
}

function createTop50Box(): PokemonBox {
    // isDefault:false so it shows in the box selector (the UI hides isDefault boxes
    // except 'default') and the user can freely edit/clone it. rule 'mega' = M-A.
    const box = createSystemBox('top50', 'MC仮想敵', createTop50Opponents(), 'mega');
    box.isDefault = false;
    return box;
}

function createMegaBattleOpponents(): MetaPokemonVariant[] {
    return MegaBattle.flatMap(base => {
        const key = base.species.toLowerCase().replace(/[^a-z0-9]/g, '');
        return expandAbilityVariants(base).map((branch, index) => ({
            ...branch,
            evs: { ...branch.evs },
            moves: [...branch.moves],
            id: `mega-battle-meta-${key}-${index}`,
            groupId: `mega-battle-group-${key}`,
            level: 50,
            ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
            ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        }));
    });
}

function createMegaBattleBox(): PokemonBox {
    const box = createSystemBox('mega-battle', 'メガシンカバトル', createMegaBattleOpponents(), 'mega');
    box.isDefault = false;
    return box;
}

function syncSystemBox(
    saved: BoxesState,
    id: string,
    name: string,
    idPrefix: string,
    rule: BattleRule,
    freshOpponents: MetaPokemonVariant[]
): void {
    const idx = saved.boxes.findIndex(b => b.id === id);
    if (idx === -1) {
        // Insert new system box after the previous system box (or at front)
        const insertAfter = SYSTEM_BOXES.findIndex(sb => sb.id === id) - 1;
        const refId = insertAfter >= 0 ? SYSTEM_BOXES[insertAfter].id : null;
        const refIdx = refId ? saved.boxes.findIndex(b => b.id === refId) : -1;
        const box = createSystemBox(id, name, freshOpponents, rule);
        saved.boxes.splice(refIdx + 1, 0, box);
    } else {
        const box = saved.boxes[idx];
        // System box names/rules are authoritative (handleRenameBox blocks isDefault boxes),
        // so always sync the display name and rule from SYSTEM_BOXES.
        box.name = name;
        box.rule = rule;
        const customOpponents = (box.opponents as StoredOpponent[]).filter(o => {
            const oid = o.id;
            return oid && !oid.startsWith(idPrefix);
        }).map(o => ({
            ...o,
            level: o.level || 50,
            ivs: o.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
            ranks: o.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        }));
        const oldSystemExclusions = box.excludedIds.filter(id => id.startsWith(idPrefix));
        const customExclusions = box.excludedIds.filter(id => !id.startsWith(idPrefix));
        const migratedSystemExclusions = freshOpponents
            .map(o => (o as StoredOpponent).id)
            .filter((id): id is string => typeof id === 'string')
            .filter(newId => oldSystemExclusions.some(oldId =>
                newId === oldId || newId.startsWith(`${oldId}-`) || oldId.startsWith(`${newId}-`)
            ));

        box.opponents = [...freshOpponents, ...customOpponents];
        box.excludedIds = [...customExclusions, ...migratedSystemExclusions];
    }
}

/**
 * Initialize boxes state (called on app start)
 */
export function initializeBoxes(
    teraOpponents: MetaPokemonVariant[],
    megaOpponents: MetaPokemonVariant[],
    zOpponents: MetaPokemonVariant[],
    dynamaxOpponents: MetaPokemonVariant[],
): BoxesState {
    const saved = loadBoxes();

    const allOpponents = [teraOpponents, megaOpponents, zOpponents, dynamaxOpponents];

    if (!saved) {
        const boxes = SYSTEM_BOXES.map((sb, i) => createSystemBox(sb.id, sb.name, allOpponents[i], sb.rule));
        // Create a starter box with sample pokemon so users can try the calculator immediately
        const starterOpponents = createStarterOpponents();
        const starterBox = createSystemBox('starter', 'お試しチーム', starterOpponents, 'mega');
        starterBox.isDefault = false;
        boxes.push(starterBox);
        // Add the MC仮想敵 box as a ready-to-use ranked opponent list.
        boxes.push(createTop50Box());
        boxes.push(createMegaBattleBox());
        return { boxes, activeBoxId: 'top50' };
    }

    SYSTEM_BOXES.forEach((sb, i) => syncSystemBox(saved, sb.id, sb.name, sb.idPrefix, sb.rule, allOpponents[i]));

    // Migrate: fix incorrect abilities in saved data
    const ABILITY_MIGRATIONS: Record<string, Record<string, string>> = {
        'Floette-Mega': { 'Flower Veil': 'Fairy Aura', 'Symbiosis': 'Fairy Aura' },
    };

    // Normalize all opponents
    saved.boxes = saved.boxes.map(box => ({
        ...box,
        opponents: (box.opponents as StoredOpponent[]).map(o => {
            const fix = ABILITY_MIGRATIONS[o.species];
            const ability = (fix && fix[o.ability]) ? fix[o.ability] : o.ability;
            return {
                ...o,
                ability,
                level: o.level || 50,
                ivs: o.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                ranks: o.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
            };
        }),
    }));

    // Ensure the starter box always exists for returning users
    const NON_CALC_IDS = new Set(['default', 'mega', 'z-default', 'dynamax-default']);
    if (!saved.boxes.find(b => b.id === 'starter')) {
        const starterOpponents = createStarterOpponents();
        const starterBox = createSystemBox('starter', 'お試しチーム', starterOpponents, 'mega');
        starterBox.isDefault = false;
        saved.boxes.push(starterBox);
    }

    // Ensure the MC仮想敵 box exists for returning users; surface it once on first add.
    // src/data/meta_top50.ts is the authoritative source for this reference list, so re-sync
    // its seeded entries on every load — otherwise edits to meta_top50.ts (species/item/etc.)
    // never reach returning users whose box was already saved to localStorage. Opponents the
    // user added to the box themselves (id not prefixed 'top50-meta-') are preserved.
    const top50Box = saved.boxes.find(b => b.id === 'top50');
    if (!top50Box) {
        saved.boxes.push(createTop50Box());
        saved.activeBoxId = 'top50';
    } else {
        // This seeded box is authoritative; keep its display name/rule in sync too.
        top50Box.name = 'MC仮想敵';
        top50Box.rule = 'mega';
        const customOpponents = (top50Box.opponents as StoredOpponent[]).filter(o => {
            const oid = o.id;
            return oid && !oid.startsWith('top50-meta-');
        });
        const freshTop50 = createTop50Opponents();
        const oldTop50Exclusions = top50Box.excludedIds.filter(id => id.startsWith('top50-meta-'));
        const customExclusions = top50Box.excludedIds.filter(id => !id.startsWith('top50-meta-'));
        const migratedTop50Exclusions = freshTop50
            .map(o => o.id)
            .filter((id): id is string => typeof id === 'string')
            .filter(newId => oldTop50Exclusions.some(oldId =>
                newId === oldId || newId.startsWith(`${oldId}-`) || oldId.startsWith(`${newId}-`)
            ));
        top50Box.opponents = [...freshTop50, ...customOpponents];
        top50Box.excludedIds = [...customExclusions, ...migratedTop50Exclusions];
    }

    // Seed the new ranked mega roster for returning users. Stable species IDs
    // preserve exclusions across data updates; keep manually added opponents.
    if (!saved.boxes.some(box => box.id === 'mega-battle')) {
        saved.boxes.push(createMegaBattleBox());
    } else {
        syncSystemBox(saved, 'mega-battle', 'メガシンカバトル', 'mega-battle-meta-', 'mega', createMegaBattleOpponents());
    }

    // Migrate: if activeBoxId points to a non-calc box, switch to a user box
    if (!saved.boxes.find(b => b.id === saved.activeBoxId) || NON_CALC_IDS.has(saved.activeBoxId)) {
        const userBox = saved.boxes.find(b => !NON_CALC_IDS.has(b.id));
        saved.activeBoxId = userBox?.id || 'starter';
    }

    return saved;
}

/**
 * Create the default box with meta opponents (kept for compatibility)
 */
export function createDefaultBox(metaOpponents: MetaPokemonVariant[]): PokemonBox {
    return createSystemBox('default', 'M-Cルール全種類', metaOpponents, 'tera');
}

/**
 * Clone a box
 */
export function cloneBox(box: PokemonBox, newName: string): PokemonBox {
    return {
        ...box,
        id: `box-${Date.now()}`,
        name: newName,
        isDefault: false,
        createdAt: Date.now(),
    };
}

/**
 * Export boxes state to JSON string (for backup/sharing)
 */
export function exportBoxes(state: BoxesState): string {
    return JSON.stringify(state, null, 2);
}

/**
 * Import boxes state from JSON string
 * Returns null if invalid
 */
export function importBoxes(json: string): BoxesState | null {
    try {
        const state = JSON.parse(json) as BoxesState;

        // Validate structure
        if (!state.boxes || !Array.isArray(state.boxes)) return null;
        if (!state.activeBoxId) return null;

        // Ensure all boxes have required fields
        for (const box of state.boxes) {
            if (!box.id || !box.name || !Array.isArray(box.opponents)) return null;
        }

        return state;
    } catch (error) {
        console.error('Failed to import boxes:', error);
        return null;
    }
}
