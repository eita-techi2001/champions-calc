'use client';

import type { PokemonStats, UserPokemonConfig } from '@/types';
import { useState } from 'react';
import { NATURE_MODIFIERS } from './constants';

interface Props {
    activeConfig: UserPokemonConfig | null;
    activeBaseStats: PokemonStats | null;
    updateActiveConfig: (config: UserPokemonConfig | null) => void;
}

/** Edits SP allocation and rank modifiers for the selected Pokémon. */
export function usePokemonStatFields({ activeConfig, activeBaseStats, updateActiveConfig }: Props) {
    const [evInputs, setEvInputs] = useState<Record<string, string>>({});
    // Champions: SP values (0-32 per stat, 66 total)
    const getTotalSPs = () => {
        if (!activeConfig) return 0;
        return Object.values(activeConfig.evs).reduce((a, b) => a + b, 0);
    };

    const updateSP = (stat: keyof PokemonStats, value: number) => {
        if (!activeConfig) return;

        // 1. Enforce Max 32 per stat (min 0)
        let newValue = Math.max(0, Math.min(32, value));

        // 2. Enforce Global 66 SP Limit
        const currentTotal = getTotalSPs();
        const currentVal = activeConfig.evs[stat];
        const budget = 66 - (currentTotal - currentVal);

        if (newValue > budget) {
            newValue = Math.max(0, budget);
        }

        updateActiveConfig({
            ...activeConfig,
            evs: { ...activeConfig.evs, [stat]: newValue }
        });
    };

    const getNatureMultiplier = (nature: string, stat: keyof PokemonStats): number => {
        const plus: Record<string, keyof PokemonStats> = {
            'Adamant': 'atk', 'Lonely': 'atk', 'Brave': 'atk', 'Naughty': 'atk',
            'Bold': 'def', 'Relaxed': 'def', 'Impish': 'def', 'Lax': 'def',
            'Modest': 'spa', 'Mild': 'spa', 'Quiet': 'spa', 'Rash': 'spa',
            'Calm': 'spd', 'Gentle': 'spd', 'Sassy': 'spd', 'Careful': 'spd',
            'Timid': 'spe', 'Hasty': 'spe', 'Jolly': 'spe', 'Naive': 'spe'
        };
        const minus: Record<string, keyof PokemonStats> = {
            'Modest': 'atk', 'Timid': 'atk', 'Calm': 'atk', 'Bold': 'atk',
            'Adamant': 'spa', 'Impish': 'spa', 'Jolly': 'spa', 'Careful': 'spa',
            'Lonely': 'def', 'Hasty': 'def', 'Mild': 'def', 'Gentle': 'def',
            'Naughty': 'spd', 'Rash': 'spd', 'Lax': 'spd', 'Naive': 'spd',
            'Brave': 'spe', 'Relaxed': 'spe', 'Quiet': 'spe', 'Sassy': 'spe'
        };

        if (plus[nature] === stat) return 1.1;
        if (minus[nature] === stat) return 0.9;
        return 1.0;
    }

    // Champions: evs field stores SP values (0-32). IV always 31.
    // 1 SP = 1 final stat at Lv50. Since EV = SP × 8 (see calculator.ts), EV/4 = SP × 2,
    // so substitute 2*sp for EV/4 in the standard Lv50 formula.
    const calcRealStat = (stat: keyof PokemonStats, base: number, sp: number, nature: string) => {
        const level = 50;
        const iv = 31; // Always 31 in Champions
        if (stat === 'hp') {
            return Math.floor((base * 2 + iv + sp * 2) * level / 100) + level + 10;
        } else {
            const val = Math.floor((base * 2 + iv + sp * 2) * level / 100) + 5;
            return Math.floor(val * getNatureMultiplier(nature, stat));
        }
    }

    const renderStatSlider = (label: string, stat: keyof PokemonStats) => {
        if (!activeConfig) return null;
        const sp = activeConfig.evs[stat]; // SP value (0-32)
        const base = activeBaseStats?.[stat] ?? 100; // Fallback 100
        const real = calcRealStat(stat, base, sp, activeConfig.nature);

        // Determine label color based on nature modifiers
        const natureModifier = NATURE_MODIFIERS[activeConfig.nature] || { boosted: null, reduced: null };
        let labelColor = 'text-slate-500';
        if (natureModifier.boosted === stat) {
            labelColor = 'text-emerald-600'; // Boosted stat
        } else if (natureModifier.reduced === stat) {
            labelColor = 'text-sky-500'; // Reduced stat
        }

        return (
            <div className="flex items-center gap-2 sm:gap-4 py-1 min-w-0" key={stat}>
                <span className={`w-10 sm:w-12 text-xs sm:text-sm font-bold ${labelColor} flex-shrink-0`}>{label}</span>

                {/* Real Stat Display */}
                <div className="w-10 sm:w-12 text-center flex-shrink-0">
                    <span className="text-base sm:text-lg font-bold text-slate-900">{real}</span>
                </div>

                {/* SP Input (Champions: 0-32) */}
                <div className="flex flex-col items-center flex-shrink-0">
                    <span className="text-xs text-gray-500 hidden sm:block">SP</span>
                    <input
                        type="number"
                        min="0" max="32"
                        value={evInputs[stat] !== undefined ? evInputs[stat] : (sp || '')}
                        onChange={(e) => setEvInputs({ ...evInputs, [stat]: e.target.value })}
                        onFocus={() => setEvInputs({ ...evInputs, [stat]: String(sp || '') })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.currentTarget.blur();
                            }
                        }}
                        onBlur={(e) => {
                            const val = e.target.value === '' ? 0 : parseInt(e.target.value);
                            if (!isNaN(val)) {
                                const clamped = Math.max(0, Math.min(32, val));
                                updateSP(stat, clamped);
                                setEvInputs((prev) => {
                                    const newInputs = { ...prev };
                                    delete newInputs[stat];
                                    return newInputs;
                                });
                            }
                        }}
                        placeholder="0"
                        className="w-12 sm:w-16 bg-white border border-slate-200 rounded px-1 sm:px-2 py-1 text-xs sm:text-sm text-center text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                </div>

                {/* Slider (0-32 SP) */}
                <input
                    type="range"
                    min="0" max="32" step="1"
                    value={sp || 0}
                    onChange={(e) => updateSP(stat, Number(e.target.value))}
                    className="flex-1 min-w-0 h-2 bg-slate-50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
            </div>
        );
    };

    const renderRankSelect = (label: string, stat: keyof PokemonStats, isOpponent: boolean = false) => {
        // Get rank value from active config
        const val = isOpponent
            ? (activeConfig?.ranks?.[stat] || 0)
            : (activeConfig?.ranks?.[stat] || 0);

        const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
            const newVal = Number(e.target.value);
            if (activeConfig) {
                updateActiveConfig({
                    ...activeConfig,
                    ranks: { ...activeConfig.ranks, [stat]: newVal } as PokemonStats
                });
            }
        };

        const colorClass = isOpponent ? "border-slate-300 focus:border-emerald-500" : "border-slate-300 focus:border-emerald-500";

        // Determine label color based on nature modifiers (only for user, not opponent)
        let labelColor = 'text-slate-500';
        if (!isOpponent && activeConfig) {
            const natureModifier = NATURE_MODIFIERS[activeConfig.nature] || { boosted: null, reduced: null };
            if (natureModifier.boosted === stat) {
                labelColor = 'text-emerald-600';
            } else if (natureModifier.reduced === stat) {
                labelColor = 'text-sky-500'; // Reduced stat
            }
        }

        return (
            <div className="flex flex-col items-center space-y-1" key={`${isOpponent ? 'opp' : 'user'}-${stat}`}>
                <span className={`text-xs ${labelColor} truncate w-full text-center`}>{label}</span>
                <select
                    value={val}
                    onChange={onChange}
                    className={`bg-gray-100 border ${colorClass} rounded px-0.5 sm:px-1 py-1 text-xs text-slate-900 focus:outline-none w-full text-center`}
                >
                    {[6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6].map(v => (
                        <option key={v} value={v}>{v > 0 ? `+${v}` : v}</option>
                    ))}
                </select>
            </div>
        );
    };

    return { getTotalSPs, renderRankSelect, renderStatSlider };
}
