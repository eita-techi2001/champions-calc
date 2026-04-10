/**
 * Classic Gen 6/7 Mega Evolutions for Pokemon Champions
 * New/unconfirmed Champions-exclusive Megas are excluded.
 */
import pokemonData from './pokemon_data_full.json';

export interface MegaData {
    baseSpecies: string;
    ability: string;
    types: string[];
    baseStats: { hp: number; atk: number; def: number; spa: number; spd: number; spe: number };
}

// Only Gen 6/7 Mega Evolutions with confirmed abilities
const CLASSIC_MEGA_LIST: string[] = [
    'Venusaur-Mega',
    'Charizard-Mega-X',
    'Charizard-Mega-Y',
    'Blastoise-Mega',
    'Beedrill-Mega',
    'Pidgeot-Mega',
    'Alakazam-Mega',
    'Slowbro-Mega',
    'Gengar-Mega',
    'Kangaskhan-Mega',
    'Pinsir-Mega',
    'Gyarados-Mega',
    'Aerodactyl-Mega',
    'Mewtwo-Mega-X',
    'Mewtwo-Mega-Y',
    'Ampharos-Mega',
    'Steelix-Mega',
    'Scizor-Mega',
    'Heracross-Mega',
    'Houndoom-Mega',
    'Tyranitar-Mega',
    'Sceptile-Mega',
    'Blaziken-Mega',
    'Swampert-Mega',
    'Gardevoir-Mega',
    'Sableye-Mega',
    'Mawile-Mega',
    'Aggron-Mega',
    'Medicham-Mega',
    'Manectric-Mega',
    'Sharpedo-Mega',
    'Camerupt-Mega',
    'Altaria-Mega',
    'Banette-Mega',
    'Absol-Mega',
    'Glalie-Mega',
    'Salamence-Mega',
    'Metagross-Mega',
    'Latias-Mega',
    'Latios-Mega',
    'Rayquaza-Mega',
    'Lopunny-Mega',
    'Garchomp-Mega',
    'Lucario-Mega',
    'Abomasnow-Mega',
    'Gallade-Mega',
    'Audino-Mega',
    'Diancie-Mega',
];

type PokemonDataEntry = {
    abilities: Record<string, string>;
    types: string[];
    baseStats: { hp: number; atk: number; def: number; spa: number; spd: number; spe: number };
};

const rawData = pokemonData as Record<string, PokemonDataEntry>;

export const MEGA_EVOLUTIONS: Record<string, MegaData> = {};

for (const species of CLASSIC_MEGA_LIST) {
    const data = rawData[species];
    if (data) {
        MEGA_EVOLUTIONS[species] = {
            baseSpecies: species.replace(/-Mega.*$/, ''),
            ability: Object.values(data.abilities)[0],
            types: data.types,
            baseStats: data.baseStats,
        };
    }
}

export function getMegaData(species: string): MegaData | undefined {
    return MEGA_EVOLUTIONS[species];
}

export function isMegaSpecies(species: string): boolean {
    return species in MEGA_EVOLUTIONS;
}

export const MEGA_SPECIES_LIST: string[] = Object.keys(MEGA_EVOLUTIONS);

/** Japanese names for Mega Evolutions */
export const MEGA_JAPANESE_NAMES: Record<string, string> = {
    'Venusaur-Mega':    'メガフシギバナ',
    'Charizard-Mega-X': 'メガリザードンX',
    'Charizard-Mega-Y': 'メガリザードンY',
    'Blastoise-Mega':   'メガカメックス',
    'Beedrill-Mega':    'メガスピアー',
    'Pidgeot-Mega':     'メガピジョット',
    'Alakazam-Mega':    'メガフーディン',
    'Slowbro-Mega':     'メガヤドラン',
    'Gengar-Mega':      'メガゲンガー',
    'Kangaskhan-Mega':  'メガガルーラ',
    'Pinsir-Mega':      'メガカイロス',
    'Gyarados-Mega':    'メガギャラドス',
    'Aerodactyl-Mega':  'メガプテラ',
    'Mewtwo-Mega-X':    'メガミュウツーX',
    'Mewtwo-Mega-Y':    'メガミュウツーY',
    'Ampharos-Mega':    'メガデンリュウ',
    'Steelix-Mega':     'メガハガネール',
    'Scizor-Mega':      'メガハッサム',
    'Heracross-Mega':   'メガヘラクロス',
    'Houndoom-Mega':    'メガヘルガー',
    'Tyranitar-Mega':   'メガバンギラス',
    'Sceptile-Mega':    'メガジュカイン',
    'Blaziken-Mega':    'メガバシャーモ',
    'Swampert-Mega':    'メガラグラージ',
    'Gardevoir-Mega':   'メガサーナイト',
    'Sableye-Mega':     'メガヤミラミ',
    'Mawile-Mega':      'メガクチート',
    'Aggron-Mega':      'メガボスゴドラ',
    'Medicham-Mega':    'メガチャーレム',
    'Manectric-Mega':   'メガライボルト',
    'Sharpedo-Mega':    'メガサメハダー',
    'Camerupt-Mega':    'メガバクーダ',
    'Altaria-Mega':     'メガチルタリス',
    'Banette-Mega':     'メガジュペッタ',
    'Absol-Mega':       'メガアブソル',
    'Glalie-Mega':      'メガオニゴーリ',
    'Salamence-Mega':   'メガボーマンダ',
    'Metagross-Mega':   'メガメタグロス',
    'Latias-Mega':      'メガラティアス',
    'Latios-Mega':      'メガラティオス',
    'Rayquaza-Mega':    'メガレックウザ',
    'Lopunny-Mega':     'メガミミロップ',
    'Garchomp-Mega':    'メガガブリアス',
    'Lucario-Mega':     'メガルカリオ',
    'Abomasnow-Mega':   'メガユキノオー',
    'Gallade-Mega':     'メガエルレイド',
    'Audino-Mega':      'メガタブンネ',
    'Diancie-Mega':     'メガディアンシー',
};
