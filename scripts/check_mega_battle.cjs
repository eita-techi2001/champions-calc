const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { Generations } = require('@smogon/calc');
const cache = new Map();
function load(file) {
    file = path.resolve(file);
    if (cache.has(file)) return cache.get(file);
    if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
    const exports = {};
    cache.set(file, exports);
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    }).outputText;
    new Function('require', 'exports', code)(name => {
        if (!name.startsWith('.') && !name.startsWith('@/')) return require(name);
        const target = name.startsWith('@/') ? path.resolve('src', name.slice(2)) : path.resolve(path.dirname(file), name);
        return load(path.extname(target) ? target : target + '.ts');
    }, exports);
    return exports;
}
const { MegaBattle } = load('src/data/mega_battle.ts');
const { MA_POKEMON_DATABASE: db } = load('src/data/ma_pokemon_database.ts');
const gen = Generations.get(9);
const megaForms = Object.keys(db).filter(s => s.includes('-Mega'));
assert.equal(MegaBattle.length, 157);
assert.equal(new Set(MegaBattle.map(p => p.species)).size, MegaBattle.length);
for (const species of megaForms) assert(MegaBattle.some(p => p.species === species), species);
for (const p of MegaBattle) {
    assert(db[p.species], p.species);
    assert(db[p.species].abilities.includes(p.ability), p.species + ': ability');
    assert(p.moves.length > 0 && p.moves.length <= 4, p.species);
    for (const move of p.moves) assert(['Physical', 'Special'].includes(gen.moves.get(move.toLowerCase().replace(/[^a-z0-9]/g, ''))?.category), move);
    assert(Object.values(p.evs).every(v => v >= 0 && v <= 32), p.species);
    assert(Object.values(p.evs).reduce((a,b) => a+b, 0) <= 66, p.species);
}
const storage = load('src/lib/storage.ts');
let saved = null;
global.window = {};
global.localStorage = { getItem: () => saved };
let state = storage.initializeBoxes([], [], [], []);
let box = state.boxes.find(b => b.id === 'mega-battle');
assert(box && !box.isDefault && box.rule === 'mega');
assert.equal(new Set(box.opponents.map(p => p.groupId)).size, 157);
assert.equal(new Set(box.opponents.map(p => p.id)).size, box.opponents.length);
const excluded = box.opponents[0].id;
box.excludedIds.push(excluded);
box.opponents.push({ ...box.opponents[0], id: 'custom-1', groupId: 'custom-1' });
box.opponents[0].moves = ['Protect'];
saved = JSON.stringify({ version: 1, state });
state = storage.initializeBoxes([], [], [], []);
box = state.boxes.find(b => b.id === 'mega-battle');
assert(box.opponents.some(p => p.id === 'custom-1'));
assert(box.excludedIds.includes(excluded));
assert(!box.opponents[0].moves.includes('Protect'));
assert.equal(state.boxes.filter(b => b.id === 'mega-battle').length, 1);
state.boxes = state.boxes.filter(b => b.id !== 'mega-battle');
saved = JSON.stringify({ version: 1, state });
assert(storage.initializeBoxes([], [], [], []).boxes.some(b => b.id === 'mega-battle'));
console.log(`Verified ${MegaBattle.length} forms, attacking moves, spreads, abilities, and saved-box migration.`);
