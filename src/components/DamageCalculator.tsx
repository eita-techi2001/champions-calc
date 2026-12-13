'use client';

import { BattleRule } from '@/types';
import BoxDialogs from './damageCalc/BoxDialogs';
import CalculationResults from './damageCalc/CalculationResults';
import { RULE_BOX_MAP, RULE_LABELS } from './damageCalc/constants';
import FieldSettings from './damageCalc/FieldSettings';
import OpponentList from './damageCalc/OpponentList';
import PokemonEditor from './damageCalc/PokemonEditor';
import TeamPicker from './damageCalc/TeamPicker';
import { useDamageCalculator } from './damageCalc/useDamageCalculator';

interface DamageCalculatorProps {
    allMoves: string[];
}

export default function DamageCalculator({ allMoves }: DamageCalculatorProps) {
    const controller = useDamageCalculator(allMoves);
    const { activeRule, calcSettings, editMode, error, handleSwitchRule, setCalcSettings, setEditMode, setError } = controller;

    return (
        <div className="calculator-app w-full max-w-7xl mx-auto px-3 sm:px-6 space-y-6 sm:space-y-8">
            {/* Header Section */}
            <div className="hero-panel">
                <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                    <span className="rule-badge">M-Cルール対応</span>
                    <span className="text-xs font-semibold text-slate-500">複数の相手を一度に比較</span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight sm:whitespace-nowrap text-slate-950">
                    ポケモン一括<br className="sm:hidden" />ダメージ計算
                </h1>
                <p className="mt-3 text-sm sm:text-base text-slate-600">
                    自分のポケモンを選ぶだけ。登録した相手へのダメージをまとめて確認できます。
                </p>
                <div className="flow-guide" aria-label="使い方">
                    <span className="flow-step is-active"><b>1</b> ポケモンを選ぶ</span>
                    <span className="flow-arrow" aria-hidden="true">›</span>
                    <span className="flow-step"><b>2</b> 条件を調整</span>
                    <span className="flow-arrow" aria-hidden="true">›</span>
                    <span className="flow-step"><b>3</b> 結果を比較</span>
                </div>
            </div>

            {/* Control Panel */}
            <div className="control-panel bg-white border border-slate-200 rounded-2xl p-3 sm:p-6 shadow-sm">

                {/* RULE SELECTOR — only M-C (mega) is shown right now. Other rules
                    are kept internally but hidden from the UI. */}
                <div className="hidden items-center gap-2 flex-wrap mb-4">
                    <span className="text-sm font-medium text-slate-500 whitespace-nowrap">ルール:</span>
                    {(Object.keys(RULE_BOX_MAP) as BattleRule[]).filter(rule => rule === 'mega').map(rule => (
                        <button
                            key={rule}
                            onClick={() => handleSwitchRule(rule)}
                            className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors border ${activeRule === rule
                                    ? 'bg-emerald-500 text-white border-emerald-500'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            {RULE_LABELS[rule]}
                        </button>
                    ))}
                    {/* Dynamax / Gigantamax 3-way selector — only shown when Dynamax rule is active */}
                    {activeRule === 'dynamax' && (
                        <div className="ml-2 flex rounded-lg border border-slate-300 overflow-hidden text-sm font-semibold">
                            {[
                                { label: 'OFF', isDynamaxed: false, isGigantamax: false },
                                { label: 'ダイマ', isDynamaxed: true, isGigantamax: false },
                                { label: '巨大マックス', isDynamaxed: true, isGigantamax: true },
                            ].map(opt => {
                                const active = calcSettings.isDynamaxed === opt.isDynamaxed
                                    && (calcSettings.isGigantamax ?? false) === opt.isGigantamax;
                                return (
                                    <button
                                        key={opt.label}
                                        onClick={() => setCalcSettings(prev => ({
                                            ...prev,
                                            isDynamaxed: opt.isDynamaxed,
                                            isGigantamax: opt.isGigantamax,
                                        }))}
                                        className={`px-3 py-1 transition-colors ${active
                                                ? 'bg-purple-500 text-white'
                                                : 'bg-white text-slate-600 hover:bg-slate-50'
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* MODE TABS */}
                <div className="mode-switch mb-5" role="tablist" aria-label="編集する内容">
                    <button
                        onClick={() => { setEditMode('user'); }}
                        role="tab"
                        aria-selected={editMode === 'user'}
                        className={`mode-switch-button ${editMode === 'user' ? 'is-active' : ''}`}
                    >
                        <span className="mode-icon" aria-hidden="true">●</span>
                        <span>自分のポケモン<small>計算する条件を設定</small></span>
                    </button>
                    <button
                        onClick={() => { setEditMode('manage'); }}
                        role="tab"
                        aria-selected={editMode === 'manage'}
                        className={`mode-switch-button ${editMode === 'manage' ? 'is-active' : ''}`}
                    >
                        <span className="mode-icon" aria-hidden="true">◆</span>
                        <span>相手リスト<small>比較するチームを管理</small></span>
                    </button>
                </div>

                <TeamPicker controller={controller} />

                <div className="flex flex-col gap-6">
                    <PokemonEditor controller={controller} />

                    <OpponentList controller={controller} />

                    <FieldSettings controller={controller} />

                </div>
                {error && (
                    <div className="mt-4 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
                        <span className="text-red-500 text-lg leading-none mt-0.5">⚠</span>
                        <div className="flex-1 min-w-0">
                            <p className="text-red-700 text-sm font-medium">計算中にエラーが発生しました</p>
                            <p className="text-red-500 text-xs mt-1 break-all">{error}</p>
                        </div>
                        <button
                            onClick={() => setError(null)}
                            className="text-red-400 hover:text-red-600 text-lg leading-none shrink-0"
                            aria-label="閉じる"
                        >✕</button>
                    </div>
                )}
            </div>

            <CalculationResults controller={controller} />

            <BoxDialogs controller={controller} />
        </div>
    );
}
