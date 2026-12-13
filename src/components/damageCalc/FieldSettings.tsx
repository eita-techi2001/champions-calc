'use client';

import type { GlobalFieldState } from '@/types';

import { VariantFilterMode } from '@/types';
import type { CalculatorController } from './useDamageCalculator';

type Props = {
    controller: Pick<
        CalculatorController,
        'calcSettings'
        | 'editMode'
        | 'globalField'
        | 'saveToDefault'
        | 'setCalcSettings'
        | 'setGlobalField'
        | 'setSaveToDefault'
    >;
};

export default function FieldSettings({ controller }: Props) {
    const {
        calcSettings,
        editMode,
        globalField,
        saveToDefault,
        setCalcSettings,
        setGlobalField,
        setSaveToDefault,
    } = controller;

    return (
        <>
            {editMode === 'user' && (
                <details className="advanced-panel bg-white rounded-xl border border-slate-200">
                    <summary className="advanced-summary">
                        <span>
                            <strong>環境・サポート設定</strong>
                            <small>天候・フィールド・壁などを使う場合だけ設定</small>
                        </span>
                        <span className="summary-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Weather & Terrain */}
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-500">天候</h4>
                                <select
                                    value={globalField.weather || 'None'}
                                    onChange={(e) => setGlobalField({ ...globalField, weather: e.target.value as GlobalFieldState['weather'] })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                >
                                    <option value="None">なし / 自動</option>
                                    <option value="Sun">晴れ</option>
                                    <option value="Rain">雨</option>
                                    <option value="Sand">砂嵐</option>
                                    <option value="Snow">雪</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-500">フィールド</h4>
                                <select
                                    value={globalField.terrain || 'None'}
                                    onChange={(e) => setGlobalField({ ...globalField, terrain: e.target.value as GlobalFieldState['terrain'] })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                >
                                    <option value="None">なし / 自動</option>
                                    <option value="Electric">エレキフィールド</option>
                                    <option value="Grassy">グラスフィールド</option>
                                    <option value="Psychic">サイコフィールド</option>
                                    <option value="Misty">ミストフィールド</option>
                                </select>
                            </div>
                            {/* Spread Damage Rule */}
                            <div className="space-y-1 pt-1">
                                <h4 className="text-sm font-bold text-slate-500">ルール</h4>
                                <label className="flex items-center space-x-2 cursor-pointer bg-slate-50/50 p-2 rounded border border-slate-200">
                                    <input
                                        type="checkbox"
                                        checked={globalField.global.isSpreadDamage ?? true}
                                        onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isSpreadDamage: e.target.checked } })}
                                        className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500"
                                    />
                                    <span className="text-sm text-gray-600">
                                        全体技: ダブルダメージ<br />
                                        (0.75倍補正あり)
                                    </span>
                                </label>
                            </div>
                            {/* Multi-Hit Count */}
                            <div className="space-y-1 pt-1">
                                <h4 className="text-sm font-bold text-slate-500">連続攻撃</h4>
                                <select
                                    value={globalField.global.multiHitCount ?? 5}
                                    onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, multiHitCount: parseInt(e.target.value) } })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                >
                                    <option value="2">2回</option>
                                    <option value="3">3回</option>
                                    <option value="4">4回</option>
                                    <option value="5">5回 (スキルリンク)</option>
                                </select>
                            </div>
                            {/* Fainted Teammates (Last Respects / Supreme Overlord) */}
                            <div className="space-y-1 pt-1">
                                <h4 className="text-sm font-bold text-slate-500">ポケモンが倒された数</h4>
                                <select
                                    value={globalField.global.faintedTeammates ?? 0}
                                    onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, faintedTeammates: parseInt(e.target.value) } })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                    title="おはかまいり / そうだいしょう に反映"
                                >
                                    <option value="0">0匹</option>
                                    <option value="1">1匹</option>
                                    <option value="2">2匹</option>
                                    <option value="3">3匹</option>
                                </select>
                            </div>
                        </div>

                        {/* Ally Side */}
                        <div className="space-y-2">
                            <h4 className="text-sm font-bold text-slate-500">味方側</h4>
                            <div className="space-y-1">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.userSide.isReflect} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isReflect: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                    <span className="text-sm text-gray-600">リフレクター</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.userSide.isLightScreen} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isLightScreen: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                    <span className="text-sm text-gray-600">ひかりのかべ</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.userSide.isFriendGuard} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isFriendGuard: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                    <span className="text-sm text-gray-600">フレンドガード</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.userSide.isHelpingHand} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isHelpingHand: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                    <span className="text-sm text-gray-600">てだすけ</span>
                                </label>
                            </div>
                        </div>

                        {/* Opponent Side */}
                        <div className="space-y-2">
                            <h4 className="text-sm font-bold text-slate-500">相手側</h4>
                            <div className="space-y-1">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.opponentSide.isReflect} onChange={(e) => setGlobalField({ ...globalField, opponentSide: { ...globalField.opponentSide, isReflect: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                    <span className="text-sm text-gray-600">リフレクター</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.opponentSide.isLightScreen} onChange={(e) => setGlobalField({ ...globalField, opponentSide: { ...globalField.opponentSide, isLightScreen: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                    <span className="text-sm text-gray-600">ひかりのかべ</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.opponentSide.isFriendGuard} onChange={(e) => setGlobalField({ ...globalField, opponentSide: { ...globalField.opponentSide, isFriendGuard: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                    <span className="text-sm text-gray-600">フレンドガード</span>
                                </label>
                            </div>
                        </div>

                        {/* Global Ruins */}
                        <div className="space-y-2">
                            <h4 className="text-sm font-bold text-slate-500">災い</h4>
                            <div className="space-y-1">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.global.isSwordOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isSwordOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                    <span className="text-sm text-gray-600">わざわいのつるぎ (B↓)</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.global.isBeadsOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isBeadsOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                    <span className="text-sm text-gray-600">わざわいのたま (D↓)</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.global.isTabletsOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isTabletsOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                    <span className="text-sm text-gray-600">わざわいのおふだ (A↓)</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.global.isVesselOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isVesselOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                    <span className="text-sm text-gray-600">わざわいのうつわ (C↓)</span>
                                </label>
                            </div>
                        </div>

                        {/* Aura */}
                        <div className="space-y-2">
                            <h4 className="text-sm font-bold text-slate-500">オーラ</h4>
                            <div className="space-y-1">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.global.isFairyAura} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isFairyAura: e.target.checked } })} className="rounded border border-slate-300 text-pink-400 focus:ring-pink-400" />
                                    <span className="text-sm text-gray-600">フェアリーオーラ</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.global.isDarkAura} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isDarkAura: e.target.checked } })} className="rounded border border-slate-300 text-purple-400 focus:ring-purple-400" />
                                    <span className="text-sm text-gray-600">ダークオーラ</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" checked={globalField.global.isAuraBreak} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isAuraBreak: e.target.checked } })} className="rounded border border-slate-300 text-gray-400 focus:ring-gray-400" />
                                    <span className="text-sm text-gray-600">オーラブレイク</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Settings Toggle */}
                    <div className="border-t border-slate-200 pt-4 mt-2">
                        <h4 className="text-sm font-bold text-slate-500 mb-2">詳細設定 (表示切替)</h4>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 space-y-1">
                                <span className="text-xs text-gray-500">特性の分岐</span>
                                <select
                                    value={calcSettings.abilityVariantMode}
                                    onChange={(e) => setCalcSettings({ ...calcSettings, abilityVariantMode: e.target.value as VariantFilterMode })}
                                    className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                                >
                                    <option value="default">すべて (重複は省略)</option>
                                    <option value="active-only">発動のみ (Active Only)</option>
                                    <option value="inactive-only">未発動のみ (Inactive Only)</option>
                                </select>
                            </div>
                            {/* テラスタルの分岐は m-a ルールでは不要のため非表示 */}
                            <div className="flex-1 space-y-1">
                                <span className="text-xs text-gray-500">その他</span>
                                <div className="flex flex-col gap-2">
                                    <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                        <input
                                            type="checkbox"
                                            checked={calcSettings.excludeWeakMoves || false}
                                            onChange={(e) => setCalcSettings({ ...calcSettings, excludeWeakMoves: e.target.checked })}
                                            className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                        />
                                        確定3発以下を除外
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                        <input
                                            type="checkbox"
                                            checked={calcSettings.showRemarks || false}
                                            onChange={(e) => setCalcSettings({ ...calcSettings, showRemarks: e.target.checked })}
                                            className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                        />
                                        備考を表示
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                        <input
                                            type="checkbox"
                                            checked={calcSettings.defLineMode === 'efficient'}
                                            onChange={(e) => setCalcSettings({ ...calcSettings, defLineMode: e.target.checked ? 'efficient' : 'hp-bias' })}
                                            className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                        />
                                        耐久ライン: 最大効率
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                        <input
                                            type="checkbox"
                                            checked={saveToDefault}
                                            onChange={(e) => setSaveToDefault(e.target.checked)}
                                            className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                        />
                                        計算時にデフォルトへ登録
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                </details>
            )}
        </>
    );
}
