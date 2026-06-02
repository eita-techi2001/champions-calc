// One-off generator: converts season2_double_top50.single.calc.json (EV values)
// into src/data/meta_top50.ts (Champions SP values, MetaPokemonVariant[]).
// EV -> SP: SP = min(32, round(EV / 8)). Run: node scripts/gen_meta_top50.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = 'D:/新しいフォルダー/pokemon kousatu/data/season2_double_top50.single.calc.json';
const OUT = 'src/data/meta_top50.ts';

const evToSp = (ev) => Math.min(32, Math.round((ev || 0) / 8));

const raw = JSON.parse(readFileSync(SRC, 'utf8'));
const meta = raw.meta;

const lines = [];
lines.push('import { MetaPokemonVariant } from \'../types\';');
lines.push('');
lines.push('// Pokemon Champions シーズン2 ダブル 使用率TOP50（1匹1型・採用率最上位）');
lines.push(`// 出典: ${meta.source}`);
lines.push(`// 取得日: ${meta.fetched_at} / season ${meta.season} / ${meta.rule} / Lv${meta.level}`);
lines.push('// 元データ(pokemon kousatu/data/season2_double_top50.single.calc.json)の EV を');
lines.push('// SP へ変換: SP = min(32, round(EV / 8))。性格・個体値31はChampions仕様。');
lines.push('// メガ種族(Charizard-Mega-Y / Froslass-Mega 等)は @smogon/calc が正しい種族値で');
lines.push('// ネイティブ解決するため、そのまま species に保持している。');
lines.push('export const MetaTop50: MetaPokemonVariant[] = [');

for (const p of raw.pokemon) {
    const evs = p.evs;
    const sp = {
        hp: evToSp(evs.hp), atk: evToSp(evs.atk), def: evToSp(evs.def),
        spa: evToSp(evs.spa), spd: evToSp(evs.spd), spe: evToSp(evs.spe),
    };
    const total = sp.hp + sp.atk + sp.def + sp.spa + sp.spd + sp.spe;
    const moves = p.moves.map((m) => JSON.stringify(m)).join(', ');
    lines.push('    {');
    lines.push(`        // #${p.rank} ${p.name_jp}  (SP合計 ${total})`);
    lines.push(`        species: ${JSON.stringify(p.species)},`);
    lines.push(`        item: ${JSON.stringify(p.item)},`);
    lines.push(`        nature: ${JSON.stringify(p.nature)},`);
    lines.push(`        ability: ${JSON.stringify(p.ability)},`);
    lines.push(`        evs: { hp: ${sp.hp}, atk: ${sp.atk}, def: ${sp.def}, spa: ${sp.spa}, spd: ${sp.spd}, spe: ${sp.spe} },`);
    lines.push(`        moves: [${moves}],`);
    if (p.remarks) lines.push(`        remarks: ${JSON.stringify(p.remarks)},`);
    lines.push('    },');
}

lines.push('];');
lines.push('');

writeFileSync(OUT, lines.join('\n'), 'utf8');
console.log(`Wrote ${OUT} with ${raw.pokemon.length} entries.`);
