/**
 * Fast shallow clones for Pokemon configs used in the damage calc hot path.
 * Avoids JSON.parse(JSON.stringify()) which is 10–50× slower for our small objects.
 */

import type { PokemonStats, UserPokemonConfig, MetaPokemonVariant } from '@/types';

function cloneStats(s: PokemonStats): PokemonStats {
    return { hp: s.hp, atk: s.atk, def: s.def, spa: s.spa, spd: s.spd, spe: s.spe };
}

function clonePartialStats(s: Partial<PokemonStats>): Partial<PokemonStats> {
    const out: Partial<PokemonStats> = {};
    if (s.hp !== undefined) out.hp = s.hp;
    if (s.atk !== undefined) out.atk = s.atk;
    if (s.def !== undefined) out.def = s.def;
    if (s.spa !== undefined) out.spa = s.spa;
    if (s.spd !== undefined) out.spd = s.spd;
    if (s.spe !== undefined) out.spe = s.spe;
    return out;
}

/** Shallow-clone a user/meta pokemon config (nested objects copied one level). */
export function clonePokeConfig<T extends UserPokemonConfig | MetaPokemonVariant>(config: T): T {
    const src = config as any;
    const c: any = {
        ...config,
        evs: cloneStats(config.evs),
        moves: config.moves ? config.moves.slice() : config.moves,
    };
    if (src.ivs) c.ivs = cloneStats(src.ivs as PokemonStats);
    if (src.ranks) c.ranks = cloneStats(src.ranks as PokemonStats);
    if (config.boosts) c.boosts = clonePartialStats(config.boosts);
    if (config.overrides) c.overrides = { ...config.overrides };
    if (src.forcedField) {
        c.forcedField = { ...src.forcedField };
    }
    return c as T;
}

/**
 * Build a config variant with only nature / EV overrides — reuses other fields by reference.
 * Safe when the calc engine only reads the config (does not mutate it).
 */
export function withEvsAndNature<T extends UserPokemonConfig | MetaPokemonVariant>(
    config: T,
    evOverrides: Partial<PokemonStats>,
    nature?: string,
): T {
    return {
        ...config,
        nature: (nature ?? config.nature) as any,
        evs: { ...config.evs, ...evOverrides },
    } as T;
}
