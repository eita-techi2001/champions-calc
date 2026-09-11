
import { MetaPokemonVariant } from '../types';
import { MA_POKEMON_DATABASE } from './ma_pokemon_database';

// Pokemon Champions Regulation M-C opponent list (eligible Pokemon + allowed mega evolutions).
// The original entries were generated from the M-A roster; M-B/M-C are completed below.
// Preserved entries (Incineroar, Farigiraf, Dragonite, Kingambit, Torkoal, Whimsicott) retain
// their original configs; all other entries are placeholders using the primary ability and
// neutral nature (Hardy). Customize as needed.
// evs field stores SP values (0-32 per stat, 66 total) per Champions spec.
export const MetaDefinitions: MetaPokemonVariant[] = [
    {
        species: "Venusaur",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Charizard",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Blastoise",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Beedrill",
        item: "",
        nature: "Hardy",
        ability: "Swarm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Pidgeot",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Arbok",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Pikachu",
        item: "",
        nature: "Hardy",
        ability: "Static",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Raichu",
        item: "",
        nature: "Hardy",
        ability: "Static",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Raichu-Alola",
        item: "",
        nature: "Hardy",
        ability: "Surge Surfer",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Clefable",
        item: "",
        nature: "Hardy",
        ability: "Cute Charm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Ninetales",
        item: "",
        nature: "Hardy",
        ability: "Flash Fire",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Ninetales-Alola",
        item: "",
        nature: "Hardy",
        ability: "Snow Cloak",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Arcanine",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Arcanine-Hisui",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Alakazam",
        item: "",
        nature: "Hardy",
        ability: "Synchronize",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Machamp",
        item: "",
        nature: "Hardy",
        ability: "Guts",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Victreebel",
        item: "",
        nature: "Hardy",
        ability: "Chlorophyll",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Slowbro",
        item: "",
        nature: "Hardy",
        ability: "Oblivious",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Slowbro-Galar",
        item: "",
        nature: "Hardy",
        ability: "Quick Draw",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gengar",
        item: "",
        nature: "Hardy",
        ability: "Cursed Body",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Kangaskhan",
        item: "",
        nature: "Hardy",
        ability: "Early Bird",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Starmie",
        item: "",
        nature: "Hardy",
        ability: "Illuminate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Pinsir",
        item: "",
        nature: "Hardy",
        ability: "Hyper Cutter",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tauros",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tauros-Paldea-Combat",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tauros-Paldea-Blaze",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tauros-Paldea-Aqua",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gyarados",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Ditto",
        item: "",
        nature: "Hardy",
        ability: "Limber",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Vaporeon",
        item: "",
        nature: "Hardy",
        ability: "Water Absorb",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Jolteon",
        item: "",
        nature: "Hardy",
        ability: "Volt Absorb",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Flareon",
        item: "",
        nature: "Hardy",
        ability: "Flash Fire",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aerodactyl",
        item: "",
        nature: "Hardy",
        ability: "Rock Head",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Snorlax",
        item: "",
        nature: "Hardy",
        ability: "Immunity",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Dragonite",
        item: "Choice Band",
        nature: "Adamant",
        ability: "Inner Focus",
        evs: { hp: 1, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Extreme Speed", "Stomping Tantrum"],
        teraType: "Normal"
    },
    {
        species: "Meganium",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Typhlosion",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Typhlosion-Hisui",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Feraligatr",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Ariados",
        item: "",
        nature: "Hardy",
        ability: "Swarm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Ampharos",
        item: "",
        nature: "Hardy",
        ability: "Static",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Azumarill",
        item: "",
        nature: "Hardy",
        ability: "Thick Fat",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Politoed",
        item: "",
        nature: "Hardy",
        ability: "Water Absorb",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Espeon",
        item: "",
        nature: "Hardy",
        ability: "Synchronize",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Umbreon",
        item: "",
        nature: "Hardy",
        ability: "Synchronize",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Slowking",
        item: "",
        nature: "Hardy",
        ability: "Oblivious",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Slowking-Galar",
        item: "",
        nature: "Hardy",
        ability: "Curious Medicine",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Forretress",
        item: "",
        nature: "Hardy",
        ability: "Sturdy",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Steelix",
        item: "",
        nature: "Hardy",
        ability: "Rock Head",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Scizor",
        item: "",
        nature: "Hardy",
        ability: "Swarm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Heracross",
        item: "",
        nature: "Hardy",
        ability: "Swarm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Skarmory",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Houndoom",
        item: "",
        nature: "Hardy",
        ability: "Early Bird",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tyranitar",
        item: "",
        nature: "Hardy",
        ability: "Sand Stream",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Pelipper",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gardevoir",
        item: "",
        nature: "Hardy",
        ability: "Synchronize",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Sableye",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aggron",
        item: "",
        nature: "Hardy",
        ability: "Sturdy",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Medicham",
        item: "",
        nature: "Hardy",
        ability: "Pure Power",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Manectric",
        item: "",
        nature: "Hardy",
        ability: "Static",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Sharpedo",
        item: "",
        nature: "Hardy",
        ability: "Rough Skin",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Camerupt",
        item: "",
        nature: "Hardy",
        ability: "Magma Armor",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Torkoal",
        item: "Charcoal",
        nature: "Quiet",
        ability: "Drought",
        evs: { hp: 32, atk: 0, def: 0, spa: 32, spd: 1, spe: 0 },
        moves: ["Eruption", "Heat Wave"],
        teraType: "Fire"
    },
    {
        species: "Altaria",
        item: "",
        nature: "Hardy",
        ability: "Natural Cure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Milotic",
        item: "",
        nature: "Hardy",
        ability: "Marvel Scale",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Castform",
        item: "",
        nature: "Hardy",
        ability: "Forecast",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Banette",
        item: "",
        nature: "Hardy",
        ability: "Insomnia",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Chimecho",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Absol",
        item: "",
        nature: "Hardy",
        ability: "Pressure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Glalie",
        item: "",
        nature: "Hardy",
        ability: "Inner Focus",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Torterra",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Infernape",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Empoleon",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Luxray",
        item: "",
        nature: "Hardy",
        ability: "Rivalry",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Roserade",
        item: "",
        nature: "Hardy",
        ability: "Natural Cure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rampardos",
        item: "",
        nature: "Hardy",
        ability: "Mold Breaker",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Bastiodon",
        item: "",
        nature: "Hardy",
        ability: "Sturdy",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Lopunny",
        item: "",
        nature: "Hardy",
        ability: "Cute Charm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Spiritomb",
        item: "",
        nature: "Hardy",
        ability: "Pressure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Garchomp",
        item: "",
        nature: "Hardy",
        ability: "Sand Veil",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Lucario",
        item: "",
        nature: "Hardy",
        ability: "Steadfast",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Hippowdon",
        item: "",
        nature: "Hardy",
        ability: "Sand Stream",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Toxicroak",
        item: "",
        nature: "Hardy",
        ability: "Anticipation",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Abomasnow",
        item: "",
        nature: "Hardy",
        ability: "Snow Warning",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Weavile",
        item: "",
        nature: "Hardy",
        ability: "Pressure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rhyperior",
        item: "",
        nature: "Hardy",
        ability: "Lightning Rod",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Leafeon",
        item: "",
        nature: "Hardy",
        ability: "Leaf Guard",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Glaceon",
        item: "",
        nature: "Hardy",
        ability: "Snow Cloak",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gliscor",
        item: "",
        nature: "Hardy",
        ability: "Hyper Cutter",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Mamoswine",
        item: "",
        nature: "Hardy",
        ability: "Oblivious",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gallade",
        item: "",
        nature: "Hardy",
        ability: "Steadfast",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Froslass",
        item: "",
        nature: "Hardy",
        ability: "Snow Cloak",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rotom",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rotom-Heat",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rotom-Wash",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rotom-Frost",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rotom-Fan",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Rotom-Mow",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Serperior",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Emboar",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Samurott",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Samurott-Hisui",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Watchog",
        item: "",
        nature: "Hardy",
        ability: "Illuminate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Liepard",
        item: "",
        nature: "Hardy",
        ability: "Limber",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Simisage",
        item: "",
        nature: "Hardy",
        ability: "Gluttony",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Simisear",
        item: "",
        nature: "Hardy",
        ability: "Gluttony",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Simipour",
        item: "",
        nature: "Hardy",
        ability: "Gluttony",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Excadrill",
        item: "",
        nature: "Hardy",
        ability: "Sand Rush",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Audino",
        item: "",
        nature: "Hardy",
        ability: "Healer",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Conkeldurr",
        item: "",
        nature: "Hardy",
        ability: "Guts",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Whimsicott",
        item: "Covert Cloak",
        nature: "Timid",
        ability: "Prankster",
        evs: { hp: 1, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Moonblast"],
        teraType: "Ghost"
    },
    {
        species: "Krookodile",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Cofagrigus",
        item: "",
        nature: "Hardy",
        ability: "Mummy",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Garbodor",
        item: "",
        nature: "Hardy",
        ability: "Stench",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Zoroark",
        item: "",
        nature: "Hardy",
        ability: "Illusion",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Zoroark-Hisui",
        item: "",
        nature: "Hardy",
        ability: "Illusion",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Reuniclus",
        item: "",
        nature: "Hardy",
        ability: "Overcoat",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Vanilluxe",
        item: "",
        nature: "Hardy",
        ability: "Ice Body",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Emolga",
        item: "",
        nature: "Hardy",
        ability: "Static",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Chandelure",
        item: "",
        nature: "Hardy",
        ability: "Flash Fire",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Beartic",
        item: "",
        nature: "Hardy",
        ability: "Snow Cloak",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Stunfisk",
        item: "",
        nature: "Hardy",
        ability: "Static",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Stunfisk-Galar",
        item: "",
        nature: "Hardy",
        ability: "Mimicry",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Golurk",
        item: "",
        nature: "Hardy",
        ability: "Iron Fist",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Hydreigon",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Volcarona",
        item: "",
        nature: "Hardy",
        ability: "Flame Body",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Chesnaught",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Delphox",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Greninja",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Diggersby",
        item: "",
        nature: "Hardy",
        ability: "Pickup",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Talonflame",
        item: "",
        nature: "Hardy",
        ability: "Flame Body",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Vivillon",
        item: "",
        nature: "Hardy",
        ability: "Shield Dust",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Floette-Eternal",
        item: "",
        nature: "Hardy",
        ability: "Flower Veil",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Florges",
        item: "",
        nature: "Hardy",
        ability: "Flower Veil",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Pangoro",
        item: "",
        nature: "Hardy",
        ability: "Iron Fist",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Furfrou",
        item: "",
        nature: "Hardy",
        ability: "Fur Coat",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Meowstic",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Meowstic-F",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aegislash",
        item: "",
        nature: "Hardy",
        ability: "Stance Change",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aegislash-Blade",
        item: "",
        nature: "Hardy",
        ability: "Stance Change",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aromatisse",
        item: "",
        nature: "Hardy",
        ability: "Healer",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Slurpuff",
        item: "",
        nature: "Hardy",
        ability: "Sweet Veil",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Clawitzer",
        item: "",
        nature: "Hardy",
        ability: "Mega Launcher",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Heliolisk",
        item: "",
        nature: "Hardy",
        ability: "Dry Skin",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tyrantrum",
        item: "",
        nature: "Hardy",
        ability: "Strong Jaw",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aurorus",
        item: "",
        nature: "Hardy",
        ability: "Refrigerate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Sylveon",
        item: "",
        nature: "Hardy",
        ability: "Cute Charm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Hawlucha",
        item: "",
        nature: "Hardy",
        ability: "Limber",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Dedenne",
        item: "",
        nature: "Hardy",
        ability: "Cheek Pouch",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Goodra",
        item: "",
        nature: "Hardy",
        ability: "Sap Sipper",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Goodra-Hisui",
        item: "",
        nature: "Hardy",
        ability: "Sap Sipper",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Klefki",
        item: "",
        nature: "Hardy",
        ability: "Prankster",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Trevenant",
        item: "",
        nature: "Hardy",
        ability: "Natural Cure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gourgeist",
        item: "",
        nature: "Hardy",
        ability: "Pickup",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gourgeist-Small",
        item: "",
        nature: "Hardy",
        ability: "Pickup",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gourgeist-Large",
        item: "",
        nature: "Hardy",
        ability: "Pickup",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gourgeist-Super",
        item: "",
        nature: "Hardy",
        ability: "Pickup",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Avalugg",
        item: "",
        nature: "Hardy",
        ability: "Own Tempo",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Avalugg-Hisui",
        item: "",
        nature: "Hardy",
        ability: "Strong Jaw",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Noivern",
        item: "",
        nature: "Hardy",
        ability: "Frisk",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Decidueye",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Decidueye-Hisui",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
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
        species: "Primarina",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Toucannon",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Crabominable",
        item: "",
        nature: "Hardy",
        ability: "Hyper Cutter",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Lycanroc",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Lycanroc-Midnight",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Lycanroc-Dusk",
        item: "",
        nature: "Hardy",
        ability: "Tough Claws",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Toxapex",
        item: "",
        nature: "Hardy",
        ability: "Merciless",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Mudsdale",
        item: "",
        nature: "Hardy",
        ability: "Own Tempo",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Araquanid",
        item: "",
        nature: "Hardy",
        ability: "Water Bubble",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Salazzle",
        item: "",
        nature: "Hardy",
        ability: "Corrosion",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tsareena",
        item: "",
        nature: "Hardy",
        ability: "Leaf Guard",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Oranguru",
        item: "",
        nature: "Hardy",
        ability: "Inner Focus",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Passimian",
        item: "",
        nature: "Hardy",
        ability: "Receiver",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Mimikyu",
        item: "",
        nature: "Hardy",
        ability: "Disguise",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Drampa",
        item: "",
        nature: "Hardy",
        ability: "Berserk",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Kommo-o",
        item: "",
        nature: "Hardy",
        ability: "Bulletproof",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Corviknight",
        item: "",
        nature: "Hardy",
        ability: "Pressure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Flapple",
        item: "",
        nature: "Hardy",
        ability: "Ripen",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Appletun",
        item: "",
        nature: "Hardy",
        ability: "Ripen",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Sandaconda",
        item: "",
        nature: "Hardy",
        ability: "Sand Spit",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Polteageist",
        item: "",
        nature: "Hardy",
        ability: "Weak Armor",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Hatterene",
        item: "",
        nature: "Hardy",
        ability: "Healer",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Mr. Rime",
        item: "",
        nature: "Hardy",
        ability: "Tangled Feet",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Runerigus",
        item: "",
        nature: "Hardy",
        ability: "Wandering Spirit",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Alcremie",
        item: "",
        nature: "Hardy",
        ability: "Sweet Veil",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Morpeko",
        item: "",
        nature: "Hardy",
        ability: "Hunger Switch",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Dragapult",
        item: "",
        nature: "Hardy",
        ability: "Clear Body",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Wyrdeer",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Kleavor",
        item: "",
        nature: "Hardy",
        ability: "Swarm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Basculegion",
        item: "",
        nature: "Hardy",
        ability: "Swift Swim",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Basculegion-F",
        item: "",
        nature: "Hardy",
        ability: "Swift Swim",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Sneasler",
        item: "",
        nature: "Hardy",
        ability: "Pressure",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Meowscarada",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Skeledirge",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Quaquaval",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Maushold",
        item: "",
        nature: "Hardy",
        ability: "Friend Guard",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Garganacl",
        item: "",
        nature: "Hardy",
        ability: "Purifying Salt",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Armarouge",
        item: "",
        nature: "Hardy",
        ability: "Flash Fire",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Ceruledge",
        item: "",
        nature: "Hardy",
        ability: "Flash Fire",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Bellibolt",
        item: "",
        nature: "Hardy",
        ability: "Electromorphosis",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Scovillain",
        item: "",
        nature: "Hardy",
        ability: "Chlorophyll",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Espathra",
        item: "",
        nature: "Hardy",
        ability: "Opportunist",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tinkaton",
        item: "",
        nature: "Hardy",
        ability: "Mold Breaker",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Palafin",
        item: "",
        nature: "Hardy",
        ability: "Zero to Hero",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Orthworm",
        item: "",
        nature: "Hardy",
        ability: "Earth Eater",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Glimmora",
        item: "",
        nature: "Hardy",
        ability: "Toxic Debris",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Farigiraf",
        item: "Throat Spray",
        nature: "Modest",
        ability: "Armor Tail",
        evs: { hp: 32, atk: 0, def: 13, spa: 20, spd: 0, spe: 0 },
        moves: ["Hyper Voice", "Psychic Noise"],
        teraType: "Fairy"
    },
    {
        species: "Kingambit",
        item: "Black Glasses",
        nature: "Adamant",
        ability: "Defiant",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 0, spe: 0 },
        moves: ["Sucker Punch", "Kowtow Cleave", "Iron Head"],
        teraType: "Dark"
    },
    {
        species: "Sinistcha",
        item: "",
        nature: "Hardy",
        ability: "Hospitality",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Archaludon",
        item: "",
        nature: "Hardy",
        ability: "Stamina",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Hydrapple",
        item: "",
        nature: "Hardy",
        ability: "Supersweet Syrup",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Venusaur-Mega",
        item: "",
        nature: "Hardy",
        ability: "Thick Fat",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Charizard-Mega-X",
        item: "",
        nature: "Hardy",
        ability: "Tough Claws",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Charizard-Mega-Y",
        item: "",
        nature: "Hardy",
        ability: "Drought",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Blastoise-Mega",
        item: "",
        nature: "Hardy",
        ability: "Mega Launcher",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Beedrill-Mega",
        item: "",
        nature: "Hardy",
        ability: "Adaptability",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Pidgeot-Mega",
        item: "",
        nature: "Hardy",
        ability: "No Guard",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Clefable-Mega",
        item: "",
        nature: "Hardy",
        ability: "Cute Charm",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Alakazam-Mega",
        item: "",
        nature: "Hardy",
        ability: "Trace",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Victreebel-Mega",
        item: "",
        nature: "Hardy",
        ability: "Chlorophyll",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Slowbro-Mega",
        item: "",
        nature: "Hardy",
        ability: "Shell Armor",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gengar-Mega",
        item: "",
        nature: "Hardy",
        ability: "Shadow Tag",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Kangaskhan-Mega",
        item: "",
        nature: "Hardy",
        ability: "Parental Bond",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Starmie-Mega",
        item: "",
        nature: "Hardy",
        ability: "Illuminate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Pinsir-Mega",
        item: "",
        nature: "Hardy",
        ability: "Aerilate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gyarados-Mega",
        item: "",
        nature: "Hardy",
        ability: "Mold Breaker",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aerodactyl-Mega",
        item: "",
        nature: "Hardy",
        ability: "Tough Claws",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Dragonite-Mega",
        item: "",
        nature: "Hardy",
        ability: "Inner Focus",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Meganium-Mega",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Feraligatr-Mega",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Ampharos-Mega",
        item: "",
        nature: "Hardy",
        ability: "Mold Breaker",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Steelix-Mega",
        item: "",
        nature: "Hardy",
        ability: "Sand Force",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Scizor-Mega",
        item: "",
        nature: "Hardy",
        ability: "Technician",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Heracross-Mega",
        item: "",
        nature: "Hardy",
        ability: "Skill Link",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Skarmory-Mega",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Houndoom-Mega",
        item: "",
        nature: "Hardy",
        ability: "Solar Power",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Tyranitar-Mega",
        item: "",
        nature: "Hardy",
        ability: "Sand Stream",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gardevoir-Mega",
        item: "",
        nature: "Hardy",
        ability: "Pixilate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Sableye-Mega",
        item: "",
        nature: "Hardy",
        ability: "Magic Bounce",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Aggron-Mega",
        item: "",
        nature: "Hardy",
        ability: "Filter",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Medicham-Mega",
        item: "",
        nature: "Hardy",
        ability: "Pure Power",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Manectric-Mega",
        item: "",
        nature: "Hardy",
        ability: "Intimidate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Sharpedo-Mega",
        item: "",
        nature: "Hardy",
        ability: "Strong Jaw",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Camerupt-Mega",
        item: "",
        nature: "Hardy",
        ability: "Sheer Force",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Altaria-Mega",
        item: "",
        nature: "Hardy",
        ability: "Pixilate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Banette-Mega",
        item: "",
        nature: "Hardy",
        ability: "Prankster",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Chimecho-Mega",
        item: "",
        nature: "Hardy",
        ability: "Levitate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Absol-Mega",
        item: "",
        nature: "Hardy",
        ability: "Magic Bounce",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Glalie-Mega",
        item: "",
        nature: "Hardy",
        ability: "Refrigerate",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Lopunny-Mega",
        item: "",
        nature: "Hardy",
        ability: "Scrappy",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Garchomp-Mega",
        item: "",
        nature: "Hardy",
        ability: "Sand Force",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Lucario-Mega",
        item: "",
        nature: "Hardy",
        ability: "Adaptability",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Abomasnow-Mega",
        item: "",
        nature: "Hardy",
        ability: "Snow Warning",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Gallade-Mega",
        item: "",
        nature: "Hardy",
        ability: "Inner Focus",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Froslass-Mega",
        item: "",
        nature: "Hardy",
        ability: "Snow Cloak",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Emboar-Mega",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Excadrill-Mega",
        item: "",
        nature: "Hardy",
        ability: "Sand Rush",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Audino-Mega",
        item: "",
        nature: "Hardy",
        ability: "Healer",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Chandelure-Mega",
        item: "",
        nature: "Hardy",
        ability: "Flash Fire",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Golurk-Mega",
        item: "",
        nature: "Hardy",
        ability: "Iron Fist",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Chesnaught-Mega",
        item: "",
        nature: "Hardy",
        ability: "Overgrow",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Delphox-Mega",
        item: "",
        nature: "Hardy",
        ability: "Blaze",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Greninja-Mega",
        item: "",
        nature: "Hardy",
        ability: "Torrent",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Floette-Mega",
        item: "",
        nature: "Hardy",
        ability: "Fairy Aura",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Meowstic-M-Mega",
        item: "",
        nature: "Hardy",
        ability: "Keen Eye",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Hawlucha-Mega",
        item: "",
        nature: "Hardy",
        ability: "Limber",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Crabominable-Mega",
        item: "",
        nature: "Hardy",
        ability: "Hyper Cutter",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Drampa-Mega",
        item: "",
        nature: "Hardy",
        ability: "Berserk",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Scovillain-Mega",
        item: "",
        nature: "Hardy",
        ability: "Chlorophyll",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    },
    {
        species: "Glimmora-Mega",
        item: "",
        nature: "Hardy",
        ability: "Toxic Debris",
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: []
    }
];

// The hand-tuned entries above predate M-B/M-C. Fill every missing roster entry
// from the authoritative DB so the "M-C all species" system box stays complete
// while preserving the custom sets already defined above.
const definedSpecies = new Set(MetaDefinitions.map(({ species }) => species));
const missingRosterSpecies = Object.keys(MA_POKEMON_DATABASE)
    .filter((species) => !definedSpecies.has(species));

MetaDefinitions.push(...missingRosterSpecies.map((species) => ({
    species,
    item: '',
    nature: 'Hardy',
    ability: MA_POKEMON_DATABASE[species].abilities[0],
    evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    moves: [],
})));
