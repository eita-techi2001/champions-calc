import { t, toEnglish } from '@/core/translator';
import { PokemonStats } from '@/types';
import { BattleRule } from '@/types';

// Helper: Hiragana to Katakana
export const hiraganaToKatakana = (src: string) => {
    return src.replace(/[\u3041-\u3096]/g, function (match) {
        var chr = match.charCodeAt(0) + 0x60;
        return String.fromCharCode(chr);
    });
};

// Header Constants
export const HEADERS_ATTACK = ['相手', '技', 'ダメージ', '確定数', '相手HP', '相手防御実数', '自分実数値', '自分持ち物', '特性'];
export const HEADERS_DEF_PHYS = ['相手', '技', 'ダメージ', '確定数', '相手攻撃実数', 'HP実数', '防御実数', '自分持ち物', '特性'];
export const HEADERS_DEF_SPEC = ['相手', '技', 'ダメージ', '確定数', '相手攻撃実数', 'HP実数', '特防実数', '自分持ち物', '特性'];
export const HEADERS_OFF_LINE = ['必要実数値', '相手', '技', '必要SP', '自分持ち物', '相手耐久', 'H1', '特性', 'H32', 'HB/HD特化'];
export const HEADERS_DEF_LINE_PHYS = ['必要実数値', '相手', '相手火力', '技', '必要SP', '自分持ち物', '特性', '特化', '無補正32SP'];
export const HEADERS_DEF_LINE_SPEC = ['必要実数値', '相手', '相手火力', '技', '必要SP', '自分持ち物', '特性', '特化', '無補正32SP'];

export const withRemarks = (headers: string[], showRemarks: boolean) =>
    showRemarks ? [...headers, '備考'] : headers;

// EV extraction helpers for sorting line tables
export function extractOffensiveEV(str: string): number {
    if (!str || str === '-') return Infinity;
    const m = str.match(/(\d+)\s*$/);
    return m ? parseInt(m[1], 10) : Infinity;
}

export function extractDefensiveEV(str: string): number {
    if (!str || str === '-' || str === '無理') return Infinity;
    if (str.startsWith('無振り')) return 0;
    let total = 0;
    const matches = str.matchAll(/[HBDS](\d+)/g);
    for (const m of matches) {
        total += parseInt(m[1], 10);
    }
    return total;
}

// 必要実数値 column extractors — used for sorting after we moved away from
// SP-based sorting (SP表記に↑が入ると直感的に並べにくいため).
//
// Offensive 必要実数値 format: "183" or "183(+1)" (with rank modifier).
//   → parse the first integer.
export function extractOffensiveRealStat(str: string): number {
    if (!str || str === '-') return Infinity;
    const m = str.match(/(\d+)/);
    return m ? parseInt(m[1], 10) : Infinity;
}

// Defensive 必要実数値 format: "H{hp}B{def}" or "H{hp}D{spd}" (optionally
// followed by ↑ from nature). Sort by physical/special bulk = HP × Def/SpD.
export function extractDefensiveRealStat(str: string): number {
    if (!str || str === '-' || str === '無理') return Infinity;
    const hp = str.match(/H(\d+)/);
    const bd = str.match(/[BD](\d+)/);
    if (hp && bd) return parseInt(hp[1], 10) * parseInt(bd[1], 10);
    if (hp) return parseInt(hp[1], 10);
    if (bd) return parseInt(bd[1], 10);
    return Infinity;
}

export const REFINED_ITEMS = [
    '',
    'Choice Band', 'Choice Specs', 'Wise Glasses', 'Muscle Band',
    'Life Orb', 'Booster Energy',
    'Sitrus Berry', 'Figy Berry',
    'Assault Vest', 'Eviolite', 'Clear Amulet', 'Expert Belt',
    'Charcoal', 'Mystic Water', 'Miracle Seed', 'Magnet', 'Hard Stone',
    'Sharp Beak', 'Poison Barb', 'Never-Melt Ice', 'Spell Tag',
    'Twisted Spoon', 'Soft Sand', 'Black Glasses', 'Metal Coat',
    'Silk Scarf', 'Dragon Fang', 'Black Belt', 'Fairy Feather'
];

export const Z_CRYSTAL_ITEMS = [
    '',
    'Normalium Z', 'Fightinium Z', 'Flyinium Z', 'Poisonium Z',
    'Groundium Z', 'Rockium Z', 'Buginium Z', 'Ghostium Z',
    'Steelium Z', 'Firium Z', 'Waterium Z', 'Grassium Z',
    'Electrium Z', 'Psychium Z', 'Icium Z', 'Dragonium Z',
    'Darkinium Z', 'Fairium Z',
    'Tapunium Z', 'Incinium Z', 'Decidium Z', 'Primarium Z',
    'Pikanium Z', 'Lunalium Z', 'Solganium Z', 'Ultranecrozium Z',
    'Mimikium Z', 'Marshadium Z',
];

export const MEGA_STONE_ITEMS = [
    '',
    'Kangaskhanite', 'Salamencite', 'Gengarite', 'Tyranitarite',
    'Charizardite X', 'Charizardite Y', 'Lucarionite', 'Mawilite',
    'Blazikenite', 'Gardevoirite', 'Mewtwonite X', 'Mewtwonite Y',
];

// Sentinel value representing "any mega stone" in the UI. Mega stones have no
// per-stone held-item effect in damage calc (mega forms are already resolved via
// species), so all mega stones collapse to this single entry. The calculator
// strips this value to '' before handing off to @smogon/calc.
export const MEGA_STONE_PLACEHOLDER = 'Mega Stone';

// Pokemon Champions Regulation M-A/M-B allowed held items (excluding mega stones).
// Source: pokemon_champions_regulation_m-a_held_items.xlsx
//
// Two-tier structure:
//   M_A_LEGAL_*  — full allow-list, used by validators (PokePaste sanitizer)
//   M_A_*        — dropdown-shown subset, items with no effect on damage are removed
//
// Items legal but excluded from the dropdown:
//   tools : Bright Powder, White Herb, Quick Claw, Mental Herb, King's Rock,
//           Focus Band, Scope Lens, Shell Bell, Choice Scarf
//   berries: Cheri / Chesto / Pecha / Rawst / Aspear / Leppa / Oran / Persim / Lum
//
// M-B additions (2026-06 解禁): damage-relevant items unlocked this regulation —
//   Muscle Band (ちからのハチマキ), Wise Glasses (ものしりメガネ),
//   Life Orb (いのちのたま), Expert Belt (たつじんのおび).
//   Metronome (メトロノーム) is intentionally omitted — its ramping multiplier is
//   stateful (depends on consecutive same-move use) and can't be modeled cleanly.
//   Non-damage M-B items (Wide Lens, Light Clay, weather rocks, Iron Ball, etc.)
//   are not added to the dropdown.
export const M_A_LEGAL_TOOL_ITEMS = [
    'Bright Powder', 'White Herb', 'Quick Claw', 'Mental Herb', "King's Rock",
    'Silver Powder', 'Focus Band', 'Scope Lens', 'Metal Coat', 'Leftovers',
    'Soft Sand', 'Hard Stone', 'Miracle Seed', 'Black Glasses', 'Black Belt',
    'Magnet', 'Mystic Water', 'Sharp Beak', 'Poison Barb', 'Never-Melt Ice',
    'Spell Tag', 'Twisted Spoon', 'Charcoal', 'Dragon Fang', 'Silk Scarf',
    'Shell Bell', 'Focus Sash', 'Choice Scarf', 'Fairy Feather', 'Light Ball',
    // M-B additions
    'Muscle Band', 'Wise Glasses', 'Life Orb', 'Expert Belt',
];

export const M_A_LEGAL_BERRY_ITEMS = [
    'Cheri Berry', 'Chesto Berry', 'Pecha Berry', 'Rawst Berry', 'Aspear Berry',
    'Leppa Berry', 'Oran Berry', 'Persim Berry', 'Lum Berry', 'Sitrus Berry',
];

export const M_A_TOOL_ITEMS = [
    // M-B additions (offensive multipliers) — shown first for visibility
    'Life Orb', 'Expert Belt', 'Muscle Band', 'Wise Glasses',
    'Silver Powder', 'Metal Coat', 'Leftovers',
    'Soft Sand', 'Hard Stone', 'Miracle Seed', 'Black Glasses', 'Black Belt',
    'Magnet', 'Mystic Water', 'Sharp Beak', 'Poison Barb', 'Never-Melt Ice',
    'Spell Tag', 'Twisted Spoon', 'Charcoal', 'Dragon Fang', 'Silk Scarf',
    'Focus Sash', 'Fairy Feather', 'Light Ball',
];

export const M_A_BERRY_ITEMS = [
    'Sitrus Berry',
];

export const M_A_RESIST_BERRY_ITEMS = [
    'Occa Berry', 'Passho Berry', 'Wacan Berry', 'Rindo Berry', 'Yache Berry',
    'Chople Berry', 'Kebia Berry', 'Shuca Berry', 'Coba Berry', 'Payapa Berry',
    'Tanga Berry', 'Charti Berry', 'Kasib Berry', 'Haban Berry', 'Colbur Berry',
    'Babiri Berry', 'Roseli Berry', 'Chilan Berry',
];

// Display order: m-a / Z / ダイマ / テラス
// Note: m-a (mega) rule maps to the 'default' system box which holds the M-A roster.
// The legacy 'mega' system box (相手チームのリスト) is kept internally but no longer
// referenced from the visible UI.
export const RULE_BOX_MAP: Record<BattleRule, string> = {
    mega:    'default',
    z:       'z-default',
    dynamax: 'dynamax-default',
    tera:    'mega',
};

export const RULE_LABELS: Record<BattleRule, string> = {
    mega:    'm-b',
    z:       'Z',
    dynamax: 'ダイマ',
    tera:    'テラス',
};

export const NATURE_MODIFIERS: Record<string, { boosted: keyof PokemonStats | null, reduced: keyof PokemonStats | null }> = {
    'Hardy': { boosted: null, reduced: null },
    'Docile': { boosted: null, reduced: null },
    'Serious': { boosted: null, reduced: null },
    'Bashful': { boosted: null, reduced: null },
    'Quirky': { boosted: null, reduced: null },
    'Lonely': { boosted: 'atk', reduced: 'def' },
    'Adamant': { boosted: 'atk', reduced: 'spa' },
    'Naughty': { boosted: 'atk', reduced: 'spd' },
    'Brave': { boosted: 'atk', reduced: 'spe' },
    'Bold': { boosted: 'def', reduced: 'atk' },
    'Impish': { boosted: 'def', reduced: 'spa' },
    'Lax': { boosted: 'def', reduced: 'spd' },
    'Relaxed': { boosted: 'def', reduced: 'spe' },
    'Modest': { boosted: 'spa', reduced: 'atk' },
    'Mild': { boosted: 'spa', reduced: 'def' },
    'Rash': { boosted: 'spa', reduced: 'spd' },
    'Quiet': { boosted: 'spa', reduced: 'spe' },
    'Calm': { boosted: 'spd', reduced: 'atk' },
    'Gentle': { boosted: 'spd', reduced: 'def' },
    'Careful': { boosted: 'spd', reduced: 'spa' },
    'Sassy': { boosted: 'spd', reduced: 'spe' },
    'Timid': { boosted: 'spe', reduced: 'atk' },
    'Hasty': { boosted: 'spe', reduced: 'def' },
    'Jolly': { boosted: 'spe', reduced: 'spa' },
    'Naive': { boosted: 'spe', reduced: 'spd' },
};

export const formatNatureName = (nature: string): string => {
    const translated = t(nature);
    return translated.replace(/\s*\([A-Z]↑[A-Z]↓\)/, '').trim();
};

export const getIconUrl = (speciesName: string) => {
    if (!speciesName) return '';

    let normalizedName = speciesName
        .replace(/（/g, '(')
        .replace(/）/g, ')');

    let englishName = toEnglish(normalizedName);

    const isRegionalForm = englishName.includes('-Alola') || englishName.includes('-Galar') ||
                           englishName.includes('-Hisui');

    englishName = englishName
        .replace(/\s*\(Active\)/gi, '')
        .replace(/\s*\(Inactive\)/gi, '')
        .replace(/\s*[\(（][^)）]*[\)）]/g, '')
        .trim();

    let slug = englishName.toLowerCase()
        .replace(/ /g, '-')
        .replace(/[.'']/g, '');

    const specialCases: Record<string, string> = {
        'calyrex-shadow': 'calyrex-shadow-rider',
        'calyrex-ice': 'calyrex-ice-rider',
        'calyrex-ice-rider': 'calyrex-ice-rider',
        'calyrex-shadow-rider': 'calyrex-shadow-rider',
        'urshifu-rapid-strike': 'urshifu-rapid-strike',
        'urshifu-single-strike': 'urshifu-single-strike',
        'landorus-therian': 'landorus-therian',
        'tornadus-therian': 'tornadus-therian',
        'thundurus-therian': 'thundurus-therian',
        'enamorus-therian': 'enamorus-therian',
        'basculin-blue-striped': 'basculin-blue-striped',
        'basculin-white-striped': 'basculin-white-striped',
        'tauros-paldea-combat': 'tauros-paldean-combat',
        'tauros-paldea-blaze': 'tauros-paldean-blaze',
        'tauros-paldea-aqua': 'tauros-paldean-aqua',
        'meowstic-f': 'meowstic-female',
        'indeedee-f': 'indeedee-female',
        'maushold-family-of-four': 'maushold',
        'maushold-family-of-three': 'maushold',
        'dudunsparce-two-segment': 'dudunsparce',
        'dudunsparce-three-segment': 'dudunsparce',
    };

    slug = specialCases[slug] || slug;

    // New Champions Mega Evolution sprites (local files, dex number → slug mapping)
    const newMegaSprites: Record<string, string> = {
        'clefable-mega': '/sprites/mega/036-m.png',
        'victreebel-mega': '/sprites/mega/071-m.png',
        'starmie-mega': '/sprites/mega/121-m.png',
        'dragonite-mega': '/sprites/mega/149-m.png',
        'meganium-mega': '/sprites/mega/154-m.png',
        'feraligatr-mega': '/sprites/mega/160-m.png',
        'skarmory-mega': '/sprites/mega/227-m.png',
        'chimecho-mega': '/sprites/mega/358-m.png',
        'froslass-mega': '/sprites/mega/478-m.png',
        'emboar-mega': '/sprites/mega/500-m.png',
        'excadrill-mega': '/sprites/mega/530-m.png',
        'chandelure-mega': '/sprites/mega/609-m.png',
        'golurk-mega': '/sprites/mega/623-m.png',
        'chesnaught-mega': '/sprites/mega/652-m.png',
        'delphox-mega': '/sprites/mega/655-m.png',
        'greninja-mega': '/sprites/mega/658-m.png',
        'floette-mega': '/sprites/mega/670-m.png',
        'meowstic-m-mega': '/sprites/mega/678-m.png',
        'hawlucha-mega': '/sprites/mega/701-m.png',
        'crabominable-mega': '/sprites/mega/740-m.png',
        'drampa-mega': '/sprites/mega/780-m.png',
        'scovillain-mega': '/sprites/mega/952-m.png',
        'glimmora-mega': '/sprites/mega/970-m.png',
        // M-B Champions-new megas
        'raichu-mega-x': '/sprites/mega/026-mx.png',
        'raichu-mega-y': '/sprites/mega/026-my.png',
        'staraptor-mega': '/sprites/mega/398-m.png',
        'scolipede-mega': '/sprites/mega/545-m.png',
        'scrafty-mega': '/sprites/mega/560-m.png',
        'eelektross-mega': '/sprites/mega/604-m.png',
        'pyroar-mega': '/sprites/mega/668-m.png',
        'malamar-mega': '/sprites/mega/687-m.png',
        'barbaracle-mega': '/sprites/mega/689-m.png',
        'dragalge-mega': '/sprites/mega/691-m.png',
        'falinks-mega': '/sprites/mega/870-m.png',
        // M-C Champions-new megas
        'absol-mega-z': '/sprites/mega/359-mz.png',
        'salamence-mega': '/sprites/mega/373-m.png',
        'garchomp-mega-z': '/sprites/mega/445-mz.png',
        'lucario-mega-z': '/sprites/mega/448-mz.png',
        'golisopod-mega': '/sprites/mega/768-m.png',
        'baxcalibur-mega': '/sprites/mega/998-m.png',
    };

    if (newMegaSprites[slug]) {
        return newMegaSprites[slug];
    }

    const isGalarOrHisui = englishName.includes('-Galar') || englishName.includes('-Hisui');
    const finalUrl = isRegionalForm
        ? (isGalarOrHisui
            ? `https://play.pokemonshowdown.com/sprites/gen5/${slug}.png`
            : `https://play.pokemonshowdown.com/sprites/dex/${slug}.png`)
        : `https://img.pokemondb.net/sprites/scarlet-violet/icon/${slug}.png`;

    return finalUrl;
};

export const getItemIconUrl = (itemName: string) => {
    if (!itemName || itemName === '-' || itemName === '(No Item)') return '';
    if (itemName === 'Booster Energy') return '/items/booster-energy.png';
    const slug = itemName.toLowerCase().replace(/ /g, '-').replace(/[^a-z0-9-]/g, '');
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${slug}.png`;
};

export const getTypeIconUrl = (typeName: string) => {
    if (!typeName || typeName === '-' || typeName === 'Terastal') return '';
    return `https://play.pokemonshowdown.com/sprites/types/${typeName}.png`;
};
