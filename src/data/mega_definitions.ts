import { MetaPokemonVariant } from '../types';

// Mega Evolution opponent list (Gen 6/7 classics)
export const MegaDefinitions: MetaPokemonVariant[] = [
    {
        species: "Kangaskhan-Mega",
        item: "Kangaskhanite",
        nature: "Adamant",
        ability: "Parental Bond",
        evs: { hp: 4, atk: 32, def: 0, spa: 0, spd: 0, spe: 28 },
        moves: ["Fake Out", "Double-Edge", "Power-Up Punch", "Low Kick"],
        teraType: "Normal"
    },
    {
        species: "Rayquaza-Mega",
        item: "",
        nature: "Adamant",
        ability: "Delta Stream",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Dragon Ascent", "Extreme Speed", "Dragon Dance", "Earthquake"],
        teraType: "Normal"
    },
    {
        species: "Salamence-Mega",
        item: "Salamencite",
        nature: "Naive",
        ability: "Aerilate",
        evs: { hp: 0, atk: 32, def: 0, spa: 4, spd: 0, spe: 28 },
        moves: ["Double-Edge", "Hyper Voice", "Dragon Dance", "Earthquake"],
        teraType: "Flying"
    },
    {
        species: "Gengar-Mega",
        item: "Gengarite",
        nature: "Timid",
        ability: "Shadow Tag",
        evs: { hp: 0, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Shadow Ball", "Sludge Bomb", "Focus Blast", "Protect"],
        teraType: "Ghost"
    },
    {
        species: "Tyranitar-Mega",
        item: "Tyranitarite",
        nature: "Adamant",
        ability: "Sand Stream",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 0, spe: 0 },
        moves: ["Rock Slide", "Crunch", "Ice Punch", "Protect"],
        teraType: "Fire"
    },
    {
        species: "Charizard-Mega-X",
        item: "Charizardite X",
        nature: "Adamant",
        ability: "Tough Claws",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Dragon Claw", "Flare Blitz", "Dragon Dance", "Protect"],
        teraType: "Fire"
    },
    {
        species: "Charizard-Mega-Y",
        item: "Charizardite Y",
        nature: "Modest",
        ability: "Drought",
        evs: { hp: 0, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Heat Wave", "Solar Beam", "Air Slash", "Protect"],
        teraType: "Fire"
    },
    {
        species: "Lucario-Mega",
        item: "Lucarionite",
        nature: "Adamant",
        ability: "Adaptability",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Close Combat", "Bullet Punch", "Extreme Speed", "Protect"],
        teraType: "Fighting"
    },
    {
        species: "Mawile-Mega",
        item: "Mawilite",
        nature: "Adamant",
        ability: "Huge Power",
        evs: { hp: 32, atk: 32, def: 1, spa: 0, spd: 0, spe: 0 },
        moves: ["Play Rough", "Iron Head", "Sucker Punch", "Protect"],
        teraType: "Fairy"
    },
    {
        species: "Blaziken-Mega",
        item: "Blazikenite",
        nature: "Adamant",
        ability: "Speed Boost",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Close Combat", "Flare Blitz", "Protect", "High Jump Kick"],
        teraType: "Fighting"
    },
    {
        species: "Gardevoir-Mega",
        item: "Gardevoirite",
        nature: "Timid",
        ability: "Pixilate",
        evs: { hp: 0, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Hyper Voice", "Psyshock", "Shadow Ball", "Protect"],
        teraType: "Fairy"
    },
    {
        species: "Mewtwo-Mega-X",
        item: "Mewtwonite X",
        nature: "Adamant",
        ability: "Steadfast",
        evs: { hp: 0, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 },
        moves: ["Close Combat", "Psycho Cut", "Ice Punch", "Protect"],
        teraType: "Psychic"
    },
    {
        species: "Mewtwo-Mega-Y",
        item: "Mewtwonite Y",
        nature: "Timid",
        ability: "Insomnia",
        evs: { hp: 0, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 },
        moves: ["Psystrike", "Aura Sphere", "Ice Beam", "Protect"],
        teraType: "Psychic"
    },
];
