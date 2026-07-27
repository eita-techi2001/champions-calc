import { AbilityBranches } from '@/data/ability_branches';
import { MetaPokemonVariant } from '@/types';

export function hasAbilityVariants(ability: string): boolean {
    return Boolean(AbilityBranches[ability]);
}

/**
 * Expand one logical opponent into every calculation variant required by its
 * ability. All opponent creation paths must use this helper so weather,
 * terrain, Intimidate, and other conditional abilities behave consistently.
 */
export function expandAbilityVariants<T extends MetaPokemonVariant>(base: T): MetaPokemonVariant[] {
    const branchFn = AbilityBranches[base.ability];
    if (branchFn) return branchFn(base);

    return [{
        ...base,
        extraLabel: base.extraLabel ?? '',
    }];
}
