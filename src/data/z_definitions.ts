import { MetaPokemonVariant } from '../types';

// Z技ルール 上位メタ (Gen 7 VGC style)
// evs field stores SP values (0-32 per stat, 66 total)
export const ZDefinitions: MetaPokemonVariant[] = [
    // --- Restricted Legendaries ---
    {
        species: "Lunala",
        item: "Lunalium Z",
        nature: "Modest",
        ability: "Shadow Shield",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 1, spe: 32 },
        moves: ["Moongeist Beam", "Psyshock", "Wide Guard"],
        teraType: "Ghost"
    },
    {
        species: "Solgaleo",
        item: "Solganium Z",
        nature: "Adamant",
        ability: "Full Metal Body",
        evs: { hp: 1, atk: 32, def: 1, spa: 0, spd: 0, spe: 32 },
        moves: ["Sunsteel Strike", "Flare Blitz", "Wide Guard"],
        teraType: "Steel"
    },
    {
        species: "Necrozma-Dusk-Mane",
        item: "Ultranecrozium Z",
        nature: "Adamant",
        ability: "Prism Armor",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 1, spe: 0 },
        moves: ["Sunsteel Strike", "Photon Geyser", "Wide Guard"],
        teraType: "Steel"
    },
    {
        species: "Necrozma-Dawn-Wings",
        item: "Ultranecrozium Z",
        nature: "Modest",
        ability: "Prism Armor",
        evs: { hp: 32, atk: 0, def: 0, spa: 32, spd: 1, spe: 1 },
        moves: ["Moongeist Beam", "Photon Geyser", "Wide Guard"],
        teraType: "Ghost"
    },
    {
        species: "Kyogre",
        item: "Blastoisinite",
        nature: "Modest",
        ability: "Drizzle",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 1, spe: 32 },
        moves: ["Water Spout", "Origin Pulse", "Ice Beam"],
        teraType: "Water"
    },
    {
        species: "Groudon",
        item: "Groundium Z",
        nature: "Adamant",
        ability: "Drought",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 1, spe: 0 },
        moves: ["Precipice Blades", "Fire Punch", "Rock Slide"],
        teraType: "Fire"
    },
    // --- Top Non-Restricted ---
    {
        species: "Incineroar",
        item: "Incinium Z",
        nature: "Careful",
        ability: "Intimidate",
        evs: { hp: 32, atk: 0, def: 11, spa: 0, spd: 16, spe: 7 },
        moves: ["Fake Out", "Knock Off", "Flare Blitz"],
        teraType: "Fire"
    },
    {
        species: "Tapu Koko",
        item: "Electrium Z",
        nature: "Timid",
        ability: "Electric Surge",
        evs: { hp: 0, atk: 0, def: 1, spa: 32, spd: 1, spe: 32 },
        moves: ["Thunderbolt", "Dazzling Gleam", "Volt Switch"],
        teraType: "Electric"
    },
    {
        species: "Tapu Fini",
        item: "Tapunium Z",
        nature: "Bold",
        ability: "Misty Surge",
        evs: { hp: 32, atk: 0, def: 20, spa: 0, spd: 13, spe: 1 },
        moves: ["Moonblast", "Muddy Water", "Nature's Madness"],
        teraType: "Water"
    },
    {
        species: "Tapu Lele",
        item: "Psychium Z",
        nature: "Modest",
        ability: "Psychic Surge",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 1, spe: 32 },
        moves: ["Psychic", "Moonblast", "Nature's Madness"],
        teraType: "Psychic"
    },
    {
        species: "Kartana",
        item: "Grassium Z",
        nature: "Jolly",
        ability: "Beast Boost",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 2, spe: 32 },
        moves: ["Leaf Blade", "Smart Strike", "Sacred Sword"],
        teraType: "Grass"
    },
    {
        species: "Nihilego",
        item: "Poisonium Z",
        nature: "Timid",
        ability: "Beast Boost",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 1, spe: 32 },
        moves: ["Sludge Bomb", "Power Gem", "Grass Knot"],
        teraType: "Rock"
    },
    {
        species: "Amoonguss",
        item: "Poisonium Z",
        nature: "Sassy",
        ability: "Regenerator",
        evs: { hp: 32, atk: 0, def: 20, spa: 0, spd: 13, spe: 0 },
        moves: ["Spore", "Pollen Puff", "Sludge Bomb"],
        teraType: "Water"
    },
    {
        species: "Arcanine",
        item: "Firium Z",
        nature: "Adamant",
        ability: "Intimidate",
        evs: { hp: 32, atk: 20, def: 7, spa: 0, spd: 7, spe: 0 },
        moves: ["Extreme Speed", "Flare Blitz", "Wild Charge"],
        teraType: "Fire"
    },
    {
        species: "Mimikyu",
        item: "Mimikium Z",
        nature: "Jolly",
        ability: "Disguise",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Shadow Claw", "Shadow Sneak", "Play Rough"],
        teraType: "Ghost"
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
        species: "Smeargle",
        item: "Focus Sash",
        nature: "Timid",
        ability: "Own Tempo",
        evs: { hp: 4, atk: 0, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Spiky Shield", "Follow Me", "Wide Guard"],
        teraType: "Normal"
    },
];
