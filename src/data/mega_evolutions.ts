/**
 * Classic Gen 6/7 Mega Evolutions for Pokemon Champions
 * New/unconfirmed Champions-exclusive Megas are excluded.
 *
 * Data is inlined (not imported from pokemon_data_full.json) so that
 * server bundles and cold starts stay lean (~3KB instead of ~400KB).
 */

export interface MegaData {
    baseSpecies: string;
    ability: string;
    types: string[];
    baseStats: { hp: number; atk: number; def: number; spa: number; spd: number; spe: number };
}

export const MEGA_EVOLUTIONS: Record<string, MegaData> = {
    "Venusaur-Mega": {
        "baseSpecies": "Venusaur",
        "ability": "Thick Fat",
        "types": [
            "Grass",
            "Poison"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 100,
            "def": 123,
            "spa": 122,
            "spd": 120,
            "spe": 80
        }
    },
    "Charizard-Mega-X": {
        "baseSpecies": "Charizard",
        "ability": "Tough Claws",
        "types": [
            "Fire",
            "Dragon"
        ],
        "baseStats": {
            "hp": 78,
            "atk": 130,
            "def": 111,
            "spa": 130,
            "spd": 85,
            "spe": 100
        }
    },
    "Charizard-Mega-Y": {
        "baseSpecies": "Charizard",
        "ability": "Drought",
        "types": [
            "Fire",
            "Flying"
        ],
        "baseStats": {
            "hp": 78,
            "atk": 104,
            "def": 78,
            "spa": 159,
            "spd": 115,
            "spe": 100
        }
    },
    "Blastoise-Mega": {
        "baseSpecies": "Blastoise",
        "ability": "Mega Launcher",
        "types": [
            "Water"
        ],
        "baseStats": {
            "hp": 79,
            "atk": 103,
            "def": 120,
            "spa": 135,
            "spd": 115,
            "spe": 78
        }
    },
    "Beedrill-Mega": {
        "baseSpecies": "Beedrill",
        "ability": "Adaptability",
        "types": [
            "Bug",
            "Poison"
        ],
        "baseStats": {
            "hp": 65,
            "atk": 150,
            "def": 40,
            "spa": 15,
            "spd": 80,
            "spe": 145
        }
    },
    "Pidgeot-Mega": {
        "baseSpecies": "Pidgeot",
        "ability": "No Guard",
        "types": [
            "Normal",
            "Flying"
        ],
        "baseStats": {
            "hp": 83,
            "atk": 80,
            "def": 80,
            "spa": 135,
            "spd": 80,
            "spe": 121
        }
    },
    "Alakazam-Mega": {
        "baseSpecies": "Alakazam",
        "ability": "Trace",
        "types": [
            "Psychic"
        ],
        "baseStats": {
            "hp": 55,
            "atk": 50,
            "def": 65,
            "spa": 175,
            "spd": 105,
            "spe": 150
        }
    },
    "Slowbro-Mega": {
        "baseSpecies": "Slowbro",
        "ability": "Shell Armor",
        "types": [
            "Water",
            "Psychic"
        ],
        "baseStats": {
            "hp": 95,
            "atk": 75,
            "def": 180,
            "spa": 130,
            "spd": 80,
            "spe": 30
        }
    },
    "Gengar-Mega": {
        "baseSpecies": "Gengar",
        "ability": "Shadow Tag",
        "types": [
            "Ghost",
            "Poison"
        ],
        "baseStats": {
            "hp": 60,
            "atk": 65,
            "def": 80,
            "spa": 170,
            "spd": 95,
            "spe": 130
        }
    },
    "Kangaskhan-Mega": {
        "baseSpecies": "Kangaskhan",
        "ability": "Parental Bond",
        "types": [
            "Normal"
        ],
        "baseStats": {
            "hp": 105,
            "atk": 125,
            "def": 100,
            "spa": 60,
            "spd": 100,
            "spe": 100
        }
    },
    "Pinsir-Mega": {
        "baseSpecies": "Pinsir",
        "ability": "Aerilate",
        "types": [
            "Bug",
            "Flying"
        ],
        "baseStats": {
            "hp": 65,
            "atk": 155,
            "def": 120,
            "spa": 65,
            "spd": 90,
            "spe": 105
        }
    },
    "Gyarados-Mega": {
        "baseSpecies": "Gyarados",
        "ability": "Mold Breaker",
        "types": [
            "Water",
            "Dark"
        ],
        "baseStats": {
            "hp": 95,
            "atk": 155,
            "def": 109,
            "spa": 70,
            "spd": 130,
            "spe": 81
        }
    },
    "Aerodactyl-Mega": {
        "baseSpecies": "Aerodactyl",
        "ability": "Tough Claws",
        "types": [
            "Rock",
            "Flying"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 135,
            "def": 85,
            "spa": 70,
            "spd": 95,
            "spe": 150
        }
    },
    "Mewtwo-Mega-X": {
        "baseSpecies": "Mewtwo",
        "ability": "Steadfast",
        "types": [
            "Psychic",
            "Fighting"
        ],
        "baseStats": {
            "hp": 106,
            "atk": 190,
            "def": 100,
            "spa": 154,
            "spd": 100,
            "spe": 130
        }
    },
    "Mewtwo-Mega-Y": {
        "baseSpecies": "Mewtwo",
        "ability": "Insomnia",
        "types": [
            "Psychic"
        ],
        "baseStats": {
            "hp": 106,
            "atk": 150,
            "def": 70,
            "spa": 194,
            "spd": 120,
            "spe": 140
        }
    },
    "Ampharos-Mega": {
        "baseSpecies": "Ampharos",
        "ability": "Mold Breaker",
        "types": [
            "Electric",
            "Dragon"
        ],
        "baseStats": {
            "hp": 90,
            "atk": 95,
            "def": 105,
            "spa": 165,
            "spd": 110,
            "spe": 45
        }
    },
    "Steelix-Mega": {
        "baseSpecies": "Steelix",
        "ability": "Sand Force",
        "types": [
            "Steel",
            "Ground"
        ],
        "baseStats": {
            "hp": 75,
            "atk": 125,
            "def": 230,
            "spa": 55,
            "spd": 95,
            "spe": 30
        }
    },
    "Scizor-Mega": {
        "baseSpecies": "Scizor",
        "ability": "Technician",
        "types": [
            "Bug",
            "Steel"
        ],
        "baseStats": {
            "hp": 70,
            "atk": 150,
            "def": 140,
            "spa": 65,
            "spd": 100,
            "spe": 75
        }
    },
    "Heracross-Mega": {
        "baseSpecies": "Heracross",
        "ability": "Skill Link",
        "types": [
            "Bug",
            "Fighting"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 185,
            "def": 115,
            "spa": 40,
            "spd": 105,
            "spe": 75
        }
    },
    "Houndoom-Mega": {
        "baseSpecies": "Houndoom",
        "ability": "Solar Power",
        "types": [
            "Dark",
            "Fire"
        ],
        "baseStats": {
            "hp": 75,
            "atk": 90,
            "def": 90,
            "spa": 140,
            "spd": 90,
            "spe": 115
        }
    },
    "Tyranitar-Mega": {
        "baseSpecies": "Tyranitar",
        "ability": "Sand Stream",
        "types": [
            "Rock",
            "Dark"
        ],
        "baseStats": {
            "hp": 100,
            "atk": 164,
            "def": 150,
            "spa": 95,
            "spd": 120,
            "spe": 71
        }
    },
    "Sceptile-Mega": {
        "baseSpecies": "Sceptile",
        "ability": "Lightning Rod",
        "types": [
            "Grass",
            "Dragon"
        ],
        "baseStats": {
            "hp": 70,
            "atk": 110,
            "def": 75,
            "spa": 145,
            "spd": 85,
            "spe": 145
        }
    },
    "Blaziken-Mega": {
        "baseSpecies": "Blaziken",
        "ability": "Speed Boost",
        "types": [
            "Fire",
            "Fighting"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 160,
            "def": 80,
            "spa": 130,
            "spd": 80,
            "spe": 100
        }
    },
    "Swampert-Mega": {
        "baseSpecies": "Swampert",
        "ability": "Swift Swim",
        "types": [
            "Water",
            "Ground"
        ],
        "baseStats": {
            "hp": 100,
            "atk": 150,
            "def": 110,
            "spa": 95,
            "spd": 110,
            "spe": 70
        }
    },
    "Gardevoir-Mega": {
        "baseSpecies": "Gardevoir",
        "ability": "Pixilate",
        "types": [
            "Psychic",
            "Fairy"
        ],
        "baseStats": {
            "hp": 68,
            "atk": 85,
            "def": 65,
            "spa": 165,
            "spd": 135,
            "spe": 100
        }
    },
    "Sableye-Mega": {
        "baseSpecies": "Sableye",
        "ability": "Magic Bounce",
        "types": [
            "Dark",
            "Ghost"
        ],
        "baseStats": {
            "hp": 50,
            "atk": 85,
            "def": 125,
            "spa": 85,
            "spd": 115,
            "spe": 20
        }
    },
    "Mawile-Mega": {
        "baseSpecies": "Mawile",
        "ability": "Huge Power",
        "types": [
            "Steel",
            "Fairy"
        ],
        "baseStats": {
            "hp": 50,
            "atk": 105,
            "def": 125,
            "spa": 55,
            "spd": 95,
            "spe": 50
        }
    },
    "Aggron-Mega": {
        "baseSpecies": "Aggron",
        "ability": "Filter",
        "types": [
            "Steel"
        ],
        "baseStats": {
            "hp": 70,
            "atk": 140,
            "def": 230,
            "spa": 60,
            "spd": 80,
            "spe": 50
        }
    },
    "Medicham-Mega": {
        "baseSpecies": "Medicham",
        "ability": "Pure Power",
        "types": [
            "Fighting",
            "Psychic"
        ],
        "baseStats": {
            "hp": 60,
            "atk": 100,
            "def": 85,
            "spa": 80,
            "spd": 85,
            "spe": 100
        }
    },
    "Manectric-Mega": {
        "baseSpecies": "Manectric",
        "ability": "Intimidate",
        "types": [
            "Electric"
        ],
        "baseStats": {
            "hp": 70,
            "atk": 75,
            "def": 80,
            "spa": 135,
            "spd": 80,
            "spe": 135
        }
    },
    "Sharpedo-Mega": {
        "baseSpecies": "Sharpedo",
        "ability": "Strong Jaw",
        "types": [
            "Water",
            "Dark"
        ],
        "baseStats": {
            "hp": 70,
            "atk": 140,
            "def": 70,
            "spa": 110,
            "spd": 65,
            "spe": 105
        }
    },
    "Camerupt-Mega": {
        "baseSpecies": "Camerupt",
        "ability": "Sheer Force",
        "types": [
            "Fire",
            "Ground"
        ],
        "baseStats": {
            "hp": 70,
            "atk": 120,
            "def": 100,
            "spa": 145,
            "spd": 105,
            "spe": 20
        }
    },
    "Altaria-Mega": {
        "baseSpecies": "Altaria",
        "ability": "Pixilate",
        "types": [
            "Dragon",
            "Fairy"
        ],
        "baseStats": {
            "hp": 75,
            "atk": 110,
            "def": 110,
            "spa": 110,
            "spd": 105,
            "spe": 80
        }
    },
    "Banette-Mega": {
        "baseSpecies": "Banette",
        "ability": "Prankster",
        "types": [
            "Ghost"
        ],
        "baseStats": {
            "hp": 64,
            "atk": 165,
            "def": 75,
            "spa": 93,
            "spd": 83,
            "spe": 75
        }
    },
    "Absol-Mega": {
        "baseSpecies": "Absol",
        "ability": "Magic Bounce",
        "types": [
            "Dark"
        ],
        "baseStats": {
            "hp": 65,
            "atk": 150,
            "def": 60,
            "spa": 115,
            "spd": 60,
            "spe": 115
        }
    },
    "Glalie-Mega": {
        "baseSpecies": "Glalie",
        "ability": "Refrigerate",
        "types": [
            "Ice"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 120,
            "def": 80,
            "spa": 120,
            "spd": 80,
            "spe": 100
        }
    },
    "Salamence-Mega": {
        "baseSpecies": "Salamence",
        "ability": "Aerilate",
        "types": [
            "Dragon",
            "Flying"
        ],
        "baseStats": {
            "hp": 95,
            "atk": 145,
            "def": 130,
            "spa": 120,
            "spd": 90,
            "spe": 120
        }
    },
    "Metagross-Mega": {
        "baseSpecies": "Metagross",
        "ability": "Tough Claws",
        "types": [
            "Steel",
            "Psychic"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 145,
            "def": 150,
            "spa": 105,
            "spd": 110,
            "spe": 110
        }
    },
    "Latias-Mega": {
        "baseSpecies": "Latias",
        "ability": "Levitate",
        "types": [
            "Dragon",
            "Psychic"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 100,
            "def": 120,
            "spa": 140,
            "spd": 150,
            "spe": 110
        }
    },
    "Latios-Mega": {
        "baseSpecies": "Latios",
        "ability": "Levitate",
        "types": [
            "Dragon",
            "Psychic"
        ],
        "baseStats": {
            "hp": 80,
            "atk": 130,
            "def": 100,
            "spa": 160,
            "spd": 120,
            "spe": 110
        }
    },
    "Rayquaza-Mega": {
        "baseSpecies": "Rayquaza",
        "ability": "Delta Stream",
        "types": [
            "Dragon",
            "Flying"
        ],
        "baseStats": {
            "hp": 105,
            "atk": 180,
            "def": 100,
            "spa": 180,
            "spd": 100,
            "spe": 115
        }
    },
    "Lopunny-Mega": {
        "baseSpecies": "Lopunny",
        "ability": "Scrappy",
        "types": [
            "Normal",
            "Fighting"
        ],
        "baseStats": {
            "hp": 65,
            "atk": 136,
            "def": 94,
            "spa": 54,
            "spd": 96,
            "spe": 135
        }
    },
    "Garchomp-Mega": {
        "baseSpecies": "Garchomp",
        "ability": "Sand Force",
        "types": [
            "Dragon",
            "Ground"
        ],
        "baseStats": {
            "hp": 108,
            "atk": 170,
            "def": 115,
            "spa": 120,
            "spd": 95,
            "spe": 92
        }
    },
    "Lucario-Mega": {
        "baseSpecies": "Lucario",
        "ability": "Adaptability",
        "types": [
            "Fighting",
            "Steel"
        ],
        "baseStats": {
            "hp": 70,
            "atk": 145,
            "def": 88,
            "spa": 140,
            "spd": 70,
            "spe": 112
        }
    },
    "Abomasnow-Mega": {
        "baseSpecies": "Abomasnow",
        "ability": "Snow Warning",
        "types": [
            "Grass",
            "Ice"
        ],
        "baseStats": {
            "hp": 90,
            "atk": 132,
            "def": 105,
            "spa": 132,
            "spd": 105,
            "spe": 30
        }
    },
    "Gallade-Mega": {
        "baseSpecies": "Gallade",
        "ability": "Inner Focus",
        "types": [
            "Psychic",
            "Fighting"
        ],
        "baseStats": {
            "hp": 68,
            "atk": 165,
            "def": 95,
            "spa": 65,
            "spd": 115,
            "spe": 110
        }
    },
    "Audino-Mega": {
        "baseSpecies": "Audino",
        "ability": "Healer",
        "types": [
            "Normal",
            "Fairy"
        ],
        "baseStats": {
            "hp": 103,
            "atk": 60,
            "def": 126,
            "spa": 80,
            "spd": 126,
            "spe": 50
        }
    },
    "Diancie-Mega": {
        "baseSpecies": "Diancie",
        "ability": "Magic Bounce",
        "types": [
            "Rock",
            "Fairy"
        ],
        "baseStats": {
            "hp": 50,
            "atk": 160,
            "def": 110,
            "spa": 160,
            "spd": 110,
            "spe": 110
        }
    },
    // Regulation M-C additions. Mega Salamence already exists above.
    "Absol-Mega-Z": {
        "baseSpecies": "Absol",
        "ability": "Sharpness",
        "types": ["Dark", "Ghost"],
        "baseStats": { "hp": 65, "atk": 154, "def": 60, "spa": 75, "spd": 60, "spe": 151 }
    },
    "Garchomp-Mega-Z": {
        "baseSpecies": "Garchomp",
        "ability": "Levitate",
        "types": ["Dragon"],
        "baseStats": { "hp": 108, "atk": 130, "def": 85, "spa": 141, "spd": 85, "spe": 151 }
    },
    "Lucario-Mega-Z": {
        "baseSpecies": "Lucario",
        "ability": "Aura Guard",
        "types": ["Fighting", "Steel"],
        "baseStats": { "hp": 70, "atk": 100, "def": 70, "spa": 164, "spd": 70, "spe": 151 }
    },
    "Golisopod-Mega": {
        "baseSpecies": "Golisopod",
        "ability": "Tough Claws",
        "types": ["Bug", "Steel"],
        "baseStats": { "hp": 75, "atk": 150, "def": 175, "spa": 70, "spd": 120, "spe": 40 }
    },
    "Baxcalibur-Mega": {
        "baseSpecies": "Baxcalibur",
        "ability": "Thermal Exchange",
        "types": ["Dragon", "Ice"],
        "baseStats": { "hp": 115, "atk": 175, "def": 117, "spa": 105, "spd": 101, "spe": 87 }
    }
};

export function getMegaData(species: string): MegaData | undefined {
    return MEGA_EVOLUTIONS[species];
}

export function isMegaSpecies(species: string): boolean {
    return species in MEGA_EVOLUTIONS;
}

export const MEGA_SPECIES_LIST: string[] = Object.keys(MEGA_EVOLUTIONS);

/** Japanese names for Mega Evolutions */
export const MEGA_JAPANESE_NAMES: Record<string, string> = {
    "Venusaur-Mega": "メガフシギバナ",
    "Charizard-Mega-X": "メガリザードンX",
    "Charizard-Mega-Y": "メガリザードンY",
    "Blastoise-Mega": "メガカメックス",
    "Beedrill-Mega": "メガスピアー",
    "Pidgeot-Mega": "メガピジョット",
    "Alakazam-Mega": "メガフーディン",
    "Slowbro-Mega": "メガヤドラン",
    "Gengar-Mega": "メガゲンガー",
    "Kangaskhan-Mega": "メガガルーラ",
    "Pinsir-Mega": "メガカイロス",
    "Gyarados-Mega": "メガギャラドス",
    "Aerodactyl-Mega": "メガプテラ",
    "Mewtwo-Mega-X": "メガミュウツーX",
    "Mewtwo-Mega-Y": "メガミュウツーY",
    "Ampharos-Mega": "メガデンリュウ",
    "Steelix-Mega": "メガハガネール",
    "Scizor-Mega": "メガハッサム",
    "Heracross-Mega": "メガヘラクロス",
    "Houndoom-Mega": "メガヘルガー",
    "Tyranitar-Mega": "メガバンギラス",
    "Sceptile-Mega": "メガジュカイン",
    "Blaziken-Mega": "メガバシャーモ",
    "Swampert-Mega": "メガラグラージ",
    "Gardevoir-Mega": "メガサーナイト",
    "Sableye-Mega": "メガヤミラミ",
    "Mawile-Mega": "メガクチート",
    "Aggron-Mega": "メガボスゴドラ",
    "Medicham-Mega": "メガチャーレム",
    "Manectric-Mega": "メガライボルト",
    "Sharpedo-Mega": "メガサメハダー",
    "Camerupt-Mega": "メガバクーダ",
    "Altaria-Mega": "メガチルタリス",
    "Banette-Mega": "メガジュペッタ",
    "Absol-Mega": "メガアブソル",
    "Glalie-Mega": "メガオニゴーリ",
    "Salamence-Mega": "メガボーマンダ",
    "Metagross-Mega": "メガメタグロス",
    "Latias-Mega": "メガラティアス",
    "Latios-Mega": "メガラティオス",
    "Rayquaza-Mega": "メガレックウザ",
    "Lopunny-Mega": "メガミミロップ",
    "Garchomp-Mega": "メガガブリアス",
    "Lucario-Mega": "メガルカリオ",
    "Abomasnow-Mega": "メガユキノオー",
    "Gallade-Mega": "メガエルレイド",
    "Audino-Mega": "メガタブンネ",
    "Diancie-Mega": "メガディアンシー",
    "Absol-Mega-Z": "メガアブソルZ",
    "Garchomp-Mega-Z": "メガガブリアスZ",
    "Lucario-Mega-Z": "メガルカリオZ",
    "Golisopod-Mega": "メガグソクムシャ",
    "Baxcalibur-Mega": "メガセグレイブ"
};
