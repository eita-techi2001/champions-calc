
import { MetaDefinitions } from './meta_definitions';
import { MetaRankings } from './meta_ranking';
import { MetaPokemonVariant } from '../types';
import { expandAbilityVariants } from '../lib/opponentVariants';

function generateMeta(): MetaPokemonVariant[] {
    const expandedList: MetaPokemonVariant[] = [];

    for (const def of MetaDefinitions) {
        const ranking = MetaRankings[def.species];
        const items = (ranking && ranking.items && ranking.items.length > 0) ? ranking.items : [def.item];

        // Create base variants for each item
        let itemVariants: MetaPokemonVariant[] = [];
        for (const item of items) {
            const variant: MetaPokemonVariant = {
                ...def,
                item: item,
            };
            itemVariants.push(variant);
        }

        // Apply the same ability branching used by every other opponent source.
        itemVariants = itemVariants.flatMap(expandAbilityVariants);

        expandedList.push(...itemVariants);
    }

    return expandedList;
}

export const MetaPokemons = generateMeta();
