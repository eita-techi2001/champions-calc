import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Generations } from '@smogon/calc';
import { load } from './helpers/loadTypeScript.mjs';

test('対戦リストの種族・特性・攻撃技とSP上限が有効', () => {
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

});

test('保存済みチームの移行でカスタム個体と除外設定を維持する', (context) => {
    context.after(() => {
        delete global.window;
        delete global.localStorage;
    });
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

});
