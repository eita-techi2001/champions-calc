import { MetaPokemonVariant } from '../types';
import { MA_POKEMON_DATABASE } from './ma_pokemon_database';
import ranked from './mega_battle_ranked.json';

// Ranked stats are aggregated by pre-mega species. Both forms share that
// species' top nature/SP spread and most-used damaging moves, in usage order.
// The published list has only ten moves; never invent missing usage ranks.
export const MegaBattle: MetaPokemonVariant[] = Object.entries(ranked.pokemon).flatMap(([base, stats]) => {
    const megaForms = Object.keys(MA_POKEMON_DATABASE).filter(species => {
        if (species === 'Floette-Mega') return base === 'Floette-Eternal';
        if (species === 'Meowstic-M-Mega') return base === 'Meowstic';
        return species.includes('-Mega') && species.replace(/-Mega.*$/, '') === base;
    });
    return [base, ...megaForms].map(species => ({
        species,
        item: 'Mega Stone',
        nature: stats.nature,
        ability: species === base ? stats.ability : MA_POKEMON_DATABASE[species].abilities[0],
        evs: { ...stats.evs },
        moves: stats.moves.map(move => move.name),
        remarks: `M-Cダブル S${ranked.season} #${stats.rank} / ${ranked.updatedAt}更新 / 配分1位 ${stats.spreadUsage}% / 技: ${stats.moves.map(move => `${move.name} ${move.rate}%`).join(', ')}${stats.moves.length < 4 ? ' / 公開上位10技の攻撃技が4つ未満' : ''}`,
    }));
});
