import { MetaPokemonVariant } from '../types';

// ダイマックスルール 上位メタ (Gen 8 VGC style)
// evs field stores SP values (0-32 per stat, 66 total)
export const DynamaxDefinitions: MetaPokemonVariant[] = [
    // --- Restricted Legendaries ---
    {
        species: "Calyrex-Shadow",
        item: "Choice Specs",
        nature: "Timid",
        ability: "As One (Spectrier)",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Astral Barrage", "Psychic", "Draining Kiss"],
        teraType: "Fairy"
    },
    {
        species: "Calyrex-Ice",
        item: "Clear Amulet",
        nature: "Adamant",
        ability: "As One (Glastrier)",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 1, spe: 0 },
        moves: ["Glacial Lance", "High Horsepower", "Trick Room"],
        teraType: "Fire"
    },
    {
        species: "Zacian-Crowned",
        item: "Rusted Sword",
        nature: "Adamant",
        ability: "Intrepid Sword",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 2, spe: 32 },
        moves: ["Behemoth Blade", "Play Rough", "Sacred Sword"],
        teraType: "Steel"
    },
    {
        species: "Zamazenta-Crowned",
        item: "Rusted Shield",
        nature: "Impish",
        ability: "Dauntless Shield",
        evs: { hp: 32, atk: 0, def: 20, spa: 0, spd: 13, spe: 1 },
        moves: ["Behemoth Bash", "Body Press", "Wide Guard"],
        teraType: "Steel"
    },
    {
        species: "Kyogre",
        item: "",
        nature: "Modest",
        ability: "Drizzle",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 1, spe: 32 },
        moves: ["Water Spout", "Origin Pulse", "Ice Beam"],
        teraType: "Water"
    },
    {
        species: "Groudon",
        item: "Clear Amulet",
        nature: "Adamant",
        ability: "Drought",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 1, spe: 0 },
        moves: ["Precipice Blades", "Heat Crash", "Rock Slide"],
        teraType: "Fire"
    },
    // --- Top Non-Restricted ---
    {
        species: "Incineroar",
        item: "Sitrus Berry",
        nature: "Careful",
        ability: "Intimidate",
        evs: { hp: 32, atk: 0, def: 20, spa: 0, spd: 13, spe: 0 },
        moves: ["Fake Out", "Knock Off", "Flare Blitz"],
        teraType: "Grass"
    },
    {
        species: "Rillaboom",
        item: "Assault Vest",
        nature: "Adamant",
        ability: "Grassy Surge",
        evs: { hp: 32, atk: 15, def: 1, spa: 0, spd: 8, spe: 10 },
        moves: ["Grassy Glide", "Wood Hammer", "High Horsepower", "U-turn"],
        teraType: "Fire"
    },
    {
        species: "Regieleki",
        item: "Choice Specs",
        nature: "Timid",
        ability: "Transistor",
        evs: { hp: 0, atk: 0, def: 0, spa: 32, spd: 2, spe: 32 },
        moves: ["Thunderbolt", "Volt Switch", "Electroweb"],
        teraType: "Electric"
    },
    {
        species: "Landorus-Therian",
        item: "Choice Scarf",
        nature: "Jolly",
        ability: "Intimidate",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 2, spe: 32 },
        moves: ["Stomping Tantrum", "Rock Slide", "U-turn"],
        teraType: "Flying"
    },
    {
        species: "Urshifu-Rapid-Strike",
        item: "Choice Band",
        nature: "Adamant",
        ability: "Unseen Fist",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 2, spe: 32 },
        moves: ["Surging Strikes", "Aqua Jet", "Close Combat"],
        teraType: "Water"
    },
    {
        species: "Venusaur",
        item: "Life Orb",
        nature: "Modest",
        ability: "Chlorophyll",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 1, spe: 32 },
        moves: ["Petal Blizzard", "Sludge Bomb", "Earth Power"],
        teraType: "Fire"
    },
    {
        species: "Porygon2",
        item: "Eviolite",
        nature: "Sassy",
        ability: "Download",
        evs: { hp: 32, atk: 0, def: 17, spa: 0, spd: 17, spe: 0 },
        moves: ["Tri Attack", "Ice Beam", "Thunderbolt"],
        teraType: "Normal"
    },
    {
        species: "Amoonguss",
        item: "Sitrus Berry",
        nature: "Sassy",
        ability: "Regenerator",
        evs: { hp: 32, atk: 0, def: 20, spa: 0, spd: 13, spe: 0 },
        moves: ["Spore", "Pollen Puff", "Sludge Bomb"],
        teraType: "Water"
    },
    {
        species: "Grimmsnarl",
        item: "Light Clay",
        nature: "Careful",
        ability: "Prankster",
        evs: { hp: 32, atk: 0, def: 13, spa: 0, spd: 20, spe: 0 },
        moves: ["Spirit Break", "Reflect", "Light Screen"],
        teraType: "Steel"
    },
    {
        species: "Whimsicott",
        item: "Focus Sash",
        nature: "Timid",
        ability: "Prankster",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Moonblast", "Tailwind", "Helping Hand"],
        teraType: "Ghost"
    },
];
