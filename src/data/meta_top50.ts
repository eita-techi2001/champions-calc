import { MetaPokemonVariant } from '../types';

// Pokemon Champions シーズン2 ダブル 使用率TOP50（1匹1型・採用率最上位）
// 出典: https://champs.pokedb.tokyo/pokemon/list?season=2&rule=1
// 取得日: 2026-05-22 23:04:55 / season 2 / double / Lv50
// 元データ(pokemon kousatu/data/season2_double_top50.single.calc.json)の EV を
// SP へ変換: SP = min(32, round(EV / 8))。性格・個体値31はChampions仕様。
// メガ種族(Charizard-Mega-Y / Froslass-Mega 等)は @smogon/calc が正しい種族値で
// ネイティブ解決するため、そのまま species に保持している。
export const MetaTop50: MetaPokemonVariant[] = [
    {
        // #1 イダイトウ (オス)  (SP合計 66)
        species: "Basculegion",
        item: "Choice Scarf",
        nature: "Adamant",
        ability: "Adaptability",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Last Respects", "Aqua Jet", "Wave Crash", "Protect"],
        remarks: "AS + h (採用率30.4%)",
    },
    {
        // #2 ガブリアス  (SP合計 66)
        species: "Garchomp",
        item: "Sitrus Berry",
        nature: "Adamant",
        ability: "Rough Skin",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Earthquake", "Dragon Claw", "Rock Slide", "Protect"],
        remarks: "AS + h (採用率24.7%)",
    },
    {
        // #3 ドドゲザン  (SP合計 66)
        species: "Kingambit",
        item: "Chople Berry",
        nature: "Adamant",
        ability: "Defiant",
        evs: { hp: 32, atk: 32, def: 0, spa: 0, spd: 2, spe: 0 },
        moves: ["Sucker Punch", "Kowtow Cleave", "Protect", "Iron Head"],
        remarks: "HA + d (採用率13.9%)",
    },
    {
        // #4 リザードン  (SP合計 66)
        species: "Charizard-Mega-Y",
        item: "Charizardite Y",
        nature: "Modest",
        ability: "Drought",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Protect", "Heat Wave", "Solar Beam", "Weather Ball"],
        remarks: "CS + h (採用率20.5%)",
    },
    {
        // #5 オオニューラ  (SP合計 66)
        species: "Sneasler",
        item: "White Herb",
        nature: "Jolly",
        ability: "Unburden",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Close Combat", "Dire Claw", "Fake Out", "Protect"],
        remarks: "AS + h (採用率44.4%)",
    },
    {
        // #6 エルフーン  (SP合計 66)
        species: "Whimsicott",
        item: "Focus Sash",
        nature: "Timid",
        ability: "Prankster",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Tailwind", "Moonblast", "Encore", "Protect"],
        remarks: "CS + h (採用率23.7%)",
    },
    {
        // #7 リキキリン  (SP合計 66)
        species: "Farigiraf",
        item: "Sitrus Berry",
        nature: "Bold",
        ability: "Armor Tail",
        evs: { hp: 32, atk: 0, def: 23, spa: 0, spd: 11, spe: 0 },
        moves: ["Trick Room", "Psychic", "Helping Hand", "Protect"],
        remarks: "HB + d (採用率8.3%)",
    },
    {
        // #8 ガオガエン  (SP合計 66)
        species: "Incineroar",
        item: "Sitrus Berry",
        nature: "Careful",
        ability: "Intimidate",
        evs: { hp: 32, atk: 0, def: 14, spa: 0, spd: 20, spe: 0 },
        moves: ["Fake Out", "Parting Shot", "Flare Blitz", "Throat Chop"],
        remarks: "HD + b (採用率7.2%)",
    },
    {
        // #9 ニンフィア  (SP合計 66)
        species: "Sylveon",
        item: "Fairy Feather",
        nature: "Modest",
        ability: "Pixilate",
        evs: { hp: 32, atk: 0, def: 2, spa: 32, spd: 0, spe: 0 },
        moves: ["Hyper Voice", "Quick Attack", "Detect", "Hyper Beam"],
        remarks: "HC + b (採用率15.1%)",
    },
    {
        // #10 ヤバソチャ  (SP合計 66)
        species: "Sinistcha",
        item: "Sitrus Berry",
        nature: "Bold",
        ability: "Hospitality",
        evs: { hp: 32, atk: 0, def: 14, spa: 0, spd: 20, spe: 0 },
        moves: ["Matcha Gotcha", "Rage Powder", "Trick Room", "Life Dew"],
        remarks: "HD + b (採用率16.1%)",
    },
    {
        // #11 プテラ  (SP合計 66)
        species: "Aerodactyl-Mega",
        item: "Aerodactylite",
        nature: "Jolly",
        ability: "Tough Claws",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Rock Slide", "Tailwind", "Dual Wingbeat", "Protect"],
        remarks: "AS + h (採用率42.4%)",
    },
    {
        // #12 ブリジュラス  (SP合計 66)
        species: "Archaludon",
        item: "Leftovers",
        nature: "Modest",
        ability: "Stamina",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Flash Cannon", "Electro Shot", "Protect", "Dragon Pulse"],
        remarks: "CS + h (採用率14.9%)",
    },
    {
        // #13 キラフロル  (SP合計 66)
        species: "Glimmora",
        item: "Focus Sash",
        nature: "Modest",
        ability: "Toxic Debris",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Power Gem", "Sludge Bomb", "Earth Power", "Spiky Shield"],
        remarks: "CS + h (採用率42.4%)",
    },
    {
        // #14 ペリッパー  (SP合計 66)
        species: "Pelipper",
        item: "Focus Sash",
        nature: "Modest",
        ability: "Drizzle",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Hurricane", "Weather Ball", "Tailwind", "Wide Guard"],
        remarks: "CS + h (採用率24.0%)",
    },
    {
        // #15 フラエッテ:永遠  (SP合計 66)
        species: "Floette-Mega",
        item: "",
        nature: "Modest",
        ability: "Fairy Aura",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Protect", "Dazzling Gleam", "Moonblast", "Ruination"],
        remarks: "CS + h (採用率28.7%)",
    },
    {
        // #16 ヤミラミ  (SP合計 57)
        species: "Sableye",
        item: "Roseli Berry",
        nature: "Careful",
        ability: "Prankster",
        evs: { hp: 32, atk: 0, def: 0, spa: 0, spd: 25, spe: 0 },
        moves: ["Encore", "Light Screen", "Rain Dance", "Reflect"],
        remarks: "HD (採用率31.1%)",
    },
    {
        // #17 カメックス  (SP合計 66)
        species: "Blastoise-Mega",
        item: "Blastoisinite",
        nature: "Modest",
        ability: "Mega Launcher",
        evs: { hp: 32, atk: 0, def: 2, spa: 32, spd: 0, spe: 0 },
        moves: ["Water Spout", "Dark Pulse", "Fake Out", "Aura Sphere"],
        remarks: "HC + b (採用率24.8%)",
    },
    {
        // #18 カイリュー  (SP合計 66)
        species: "Dragonite-Mega",
        item: "",
        nature: "Modest",
        ability: "Inner Focus",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Protect", "Tailwind", "Extreme Speed", "Hurricane"],
        remarks: "CS + h (採用率39.7%)",
    },
    {
        // #19 バンギラス  (SP合計 66)
        species: "Tyranitar",
        item: "Tyranitarite",
        nature: "Adamant",
        ability: "Sand Stream",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Rock Slide", "Knock Off", "Protect", "Low Kick"],
        remarks: "AS + h (採用率16.1%)",
    },
    {
        // #20 フシギバナ  (SP合計 66)
        species: "Venusaur-Mega",
        item: "Venusaurite",
        nature: "Modest",
        ability: "Thick Fat",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Sludge Bomb", "Protect", "Earth Power", "Giga Drain"],
        remarks: "CS + h (採用率15.9%)",
    },
    {
        // #21 ウォッシュロトム  (SP合計 66)
        species: "Rotom-Wash",
        item: "Sitrus Berry",
        nature: "Modest",
        ability: "Levitate",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Hydro Pump", "Thunderbolt", "Will-O-Wisp", "Protect"],
        remarks: "CS + h (採用率11.9%)",
    },
    {
        // #22 コータス  (SP合計 66)
        species: "Torkoal",
        item: "Charcoal",
        nature: "Quiet",
        ability: "Drought",
        evs: { hp: 32, atk: 0, def: 0, spa: 32, spd: 2, spe: 0 },
        moves: ["Eruption", "Protect", "Weather Ball", "Heat Wave"],
        remarks: "HC + d (採用率42.6%)",
    },
    {
        // #23 ガルーラ  (SP合計 66)
        species: "Kangaskhan-Mega",
        item: "Kangaskhanite",
        nature: "Adamant",
        ability: "Parental Bond",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 1, spe: 0 },
        moves: ["Fake Out", "Double-Edge", "Ice Punch", "Last Resort"],
        remarks: "HA + bd (採用率25.7%)",
    },
    {
        // #24 ミロカロス  (SP合計 66)
        species: "Milotic",
        item: "Leftovers",
        nature: "Bold",
        ability: "Competitive",
        evs: { hp: 31, atk: 0, def: 21, spa: 1, spd: 12, spe: 1 },
        moves: ["Scald", "Protect", "Icy Wind", "Recover"],
        remarks: "HB + cds (採用率6.3%)",
    },
    {
        // #25 ゲンガー  (SP合計 66)
        species: "Gengar-Mega",
        item: "Gengarite",
        nature: "Timid",
        ability: "Shadow Tag",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Shadow Ball", "Protect", "Perish Song", "Disable"],
        remarks: "CS + h (採用率20.8%)",
    },
    {
        // #26 ハッサム  (SP合計 66)
        species: "Scizor-Mega",
        item: "Scizorite",
        nature: "Adamant",
        ability: "Technician",
        evs: { hp: 32, atk: 32, def: 0, spa: 0, spd: 2, spe: 0 },
        moves: ["Bullet Punch", "Protect", "Bug Bite", "Swords Dance"],
        remarks: "HA + d (採用率23.1%)",
    },
    {
        // #27 ファイアロー  (SP合計 66)
        species: "Talonflame",
        item: "Sharp Beak",
        nature: "Jolly",
        ability: "Gale Wings",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Tailwind", "Protect", "Flare Blitz", "Acrobatics"],
        remarks: "AS + h (採用率40.6%)",
    },
    {
        // #28 サーナイト  (SP合計 66)
        species: "Gardevoir-Mega",
        item: "Gardevoirite",
        nature: "Modest",
        ability: "Pixilate",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Hyper Voice", "Protect", "Psychic", "Trick Room"],
        remarks: "CS + h (採用率13.8%)",
    },
    {
        // #29 ニョロトノ  (SP合計 66)
        species: "Politoed",
        item: "Sitrus Berry",
        nature: "Calm",
        ability: "Drizzle",
        evs: { hp: 32, atk: 0, def: 11, spa: 0, spd: 20, spe: 3 },
        moves: ["Weather Ball", "Protect", "Perish Song", "Encore"],
        remarks: "HD + bs (採用率17.0%)",
    },
    {
        // #30 ユキメノコ  (SP合計 66)
        species: "Froslass-Mega",
        item: "",
        nature: "Timid",
        ability: "Snow Cloak",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Blizzard", "Shadow Ball", "Protect", "Aurora Veil"],
        remarks: "CS + h (採用率33.2%)",
    },
    {
        // #31 アーマーガア  (SP合計 66)
        species: "Corviknight",
        item: "Leftovers",
        nature: "Impish",
        ability: "Mirror Armor",
        evs: { hp: 27, atk: 11, def: 1, spa: 0, spd: 5, spe: 22 },
        moves: ["Brave Bird", "Tailwind", "Roost", "Iron Head"],
        remarks: "HS + abd (採用率11.7%)",
    },
    {
        // #32 イッカネズミ  (SP合計 66)
        species: "Maushold",
        item: "Kasib Berry",
        nature: "Jolly",
        ability: "Friend Guard",
        evs: { hp: 32, atk: 0, def: 2, spa: 0, spd: 0, spe: 32 },
        moves: ["Follow Me", "Protect", "Super Fang", "Encore"],
        remarks: "HS + b (採用率13.9%)",
    },
    {
        // #33 ドリュウズ  (SP合計 66)
        species: "Excadrill",
        item: "Focus Sash",
        nature: "Adamant",
        ability: "Sand Rush",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Iron Head", "Protect", "Rock Slide", "Earthquake"],
        remarks: "AS + h (採用率50.3%)",
    },
    {
        // #34 キュウコン (アローラ)  (SP合計 66)
        species: "Ninetales-Alola",
        item: "Never-Melt Ice",
        nature: "Timid",
        ability: "Snow Warning",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Blizzard", "Freeze-Dry", "Protect", "Aurora Veil"],
        remarks: "CS + h (採用率23.9%)",
    },
    {
        // #35 ギルガルド  (SP合計 66)
        species: "Aegislash-Both",
        item: "Spell Tag",
        nature: "Adamant",
        ability: "Stance Change",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Shadow Sneak", "King's Shield", "Poltergeist", "Iron Head"],
        remarks: "AS + h (採用率23.5%)",
    },
    {
        // #36 スコヴィラン  (SP合計 66)
        species: "Scovillain-Mega",
        item: "",
        nature: "Calm",
        ability: "Chlorophyll",
        evs: { hp: 32, atk: 0, def: 19, spa: 0, spd: 15, spe: 0 },
        moves: ["Rage Powder", "Protect", "Leech Seed", "Overheat"],
        remarks: "HB + d (採用率24.5%)",
    },
    {
        // #37 ジャラランガ  (SP合計 66)
        species: "Kommo-o",
        item: "Leftovers",
        nature: "Modest",
        ability: "Soundproof",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Clanging Scales", "Protect", "Aura Sphere", "Clangorous Soul"],
        remarks: "CS + h (採用率28.6%)",
    },
    {
        // #38 エルレイド  (SP合計 66)
        species: "Gallade",
        item: "Focus Sash",
        nature: "Adamant",
        ability: "Sharpness",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Sacred Sword", "Psycho Cut", "Leaf Blade", "Protect"],
        remarks: "AS + h (採用率54.4%)",
    },
    {
        // #39 ビビヨン  (SP合計 66)
        species: "Vivillon",
        item: "Choice Scarf",
        nature: "Timid",
        ability: "Compound Eyes",
        evs: { hp: 0, atk: 0, def: 24, spa: 5, spd: 5, spe: 32 },
        moves: ["Sleep Powder", "Hurricane", "Rage Powder", "Tailwind"],
        remarks: "BS + cd (採用率34.3%)",
    },
    {
        // #40 アシレーヌ  (SP合計 66)
        species: "Primarina",
        item: "Mystic Water",
        nature: "Modest",
        ability: "Liquid Voice",
        evs: { hp: 32, atk: 0, def: 2, spa: 32, spd: 0, spe: 0 },
        moves: ["Hyper Voice", "Protect", "Moonblast", "Calm Mind"],
        remarks: "HC + b (採用率13.3%)",
    },
    {
        // #41 ミミロップ  (SP合計 66)
        species: "Lopunny-Mega",
        item: "Lopunnite",
        nature: "Jolly",
        ability: "Scrappy",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Fake Out", "Close Combat", "Encore", "Triple Axel"],
        remarks: "AS + h (採用率43.9%)",
    },
    {
        // #42 アマージョ  (SP合計 66)
        species: "Tsareena",
        item: "Choice Scarf",
        nature: "Adamant",
        ability: "Queenly Majesty",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Triple Axel", "Trop Kick", "Protect", "Low Kick"],
        remarks: "AS + h (採用率30.0%)",
    },
    {
        // #43 サザンドラ  (SP合計 66)
        species: "Hydreigon",
        item: "Choice Scarf",
        nature: "Modest",
        ability: "Levitate",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Dark Pulse", "Draco Meteor", "Snarl", "Heat Wave"],
        remarks: "CS + h (採用率32.0%)",
    },
    {
        // #44 メガニウム  (SP合計 66)
        species: "Meganium-Mega",
        item: "",
        nature: "Modest",
        ability: "Overgrow",
        evs: { hp: 32, atk: 0, def: 0, spa: 32, spd: 0, spe: 2 },
        moves: ["Solar Beam", "Dazzling Gleam", "Weather Ball", "Protect"],
        remarks: "HC + s (採用率30.3%)",
    },
    {
        // #45 バクフーン (ヒスイ)  (SP合計 66)
        species: "Typhlosion",
        item: "Choice Scarf",
        nature: "Modest",
        ability: "Frisk",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Eruption", "Shadow Ball", "Heat Wave", "Protect"],
        remarks: "CS + h (採用率66.2%)",
    },
    {
        // #46 バクーダ  (SP合計 66)
        species: "Camerupt-Mega",
        item: "Cameruptite",
        nature: "Quiet",
        ability: "Sheer Force",
        evs: { hp: 32, atk: 0, def: 2, spa: 32, spd: 0, spe: 0 },
        moves: ["Earth Power", "Protect", "Heat Wave", "Ancient Power"],
        remarks: "HC + b (採用率73.3%)",
    },
    {
        // #47 ソウブレイズ  (SP合計 66)
        species: "Ceruledge",
        item: "Focus Sash",
        nature: "Adamant",
        ability: "Flash Fire",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Bitter Blade", "Shadow Sneak", "Protect", "Swords Dance"],
        remarks: "AS + h (採用率13.1%)",
    },
    {
        // #48 ケケンカニ  (SP合計 66)
        species: "Crabominable-Mega",
        item: "",
        nature: "Brave",
        ability: "Hyper Cutter",
        evs: { hp: 32, atk: 32, def: 2, spa: 0, spd: 0, spe: 0 },
        moves: ["Ice Hammer", "Drain Punch", "Protect", "Mach Punch"],
        remarks: "HA + b (採用率58.9%)",
    },
    {
        // #49 マスカーニャ  (SP合計 66)
        species: "Meowscarada",
        item: "Choice Scarf",
        nature: "Adamant",
        ability: "Protean",
        evs: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Flower Trick", "Triple Axel", "Knock Off", "U-turn"],
        remarks: "AS + h (採用率50.8%)",
    },
    {
        // #50 ゾロアーク (ヒスイ)  (SP合計 66)
        species: "Zoroark",
        item: "Choice Scarf",
        nature: "Modest",
        ability: "Illusion",
        evs: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Icy Wind", "Shadow Ball", "Hyper Voice", "Bitter Malice"],
        remarks: "CS + h (採用率50.8%)",
    },
];
