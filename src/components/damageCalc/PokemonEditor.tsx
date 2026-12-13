'use client';

import { t, tType } from '@/core/translator';
import AutocompleteInput from './AutocompleteInput';
import { getIconUrl, M_A_BERRY_ITEMS, M_A_RESIST_BERRY_ITEMS, M_A_TOOL_ITEMS, MEGA_STONE_PLACEHOLDER, REFINED_ITEMS, Z_CRYSTAL_ITEMS } from './constants';
import type { CalculatorController } from './useDamageCalculator';

type Props = {
    controller: Pick<
        CalculatorController,
        'TERA_TYPES'
        | 'activeConfig'
        | 'activeRule'
        | 'availableAbilities'
        | 'currentConfig'
        | 'editMode'
        | 'getTotalSPs'
        | 'handleAddCustomOpponent'
        | 'handleCalculate'
        | 'handleLoadOpponent'
        | 'handleLoadUserPokemon'
        | 'isPending'
        | 'isThinkingMoves'
        | 'manageScreen'
        | 'opponentConfig'
        | 'renderRankSelect'
        | 'renderStatSlider'
        | 'resetOpponentForm'
        | 'saveMessage'
        | 'selectedConfig'
        | 'selectedOpponent'
        | 'setOpponentConfig'
        | 'setSelectedConfig'
        | 'setSelectedOpponent'
        | 'translatedMovesList'
        | 'translatedSpeciesList'
        | 'updateActiveConfig'
    >;
};

export default function PokemonEditor({ controller }: Props) {
    const {
        TERA_TYPES,
        activeConfig,
        activeRule,
        availableAbilities,
        currentConfig,
        editMode,
        getTotalSPs,
        handleAddCustomOpponent,
        handleCalculate,
        handleLoadOpponent,
        handleLoadUserPokemon,
        isPending,
        isThinkingMoves,
        manageScreen,
        opponentConfig,
        renderRankSelect,
        renderStatSlider,
        resetOpponentForm,
        saveMessage,
        selectedConfig,
        selectedOpponent,
        setOpponentConfig,
        setSelectedConfig,
        setSelectedOpponent,
        translatedMovesList,
        translatedSpeciesList,
        updateActiveConfig,
    } = controller;

    return (
        <>
            {/* Form panels render for user/opponent tabs AND inline in manage
                detail mode when a pokemon is being edited (opponentConfig set). */}
            {(editMode !== 'manage' || (manageScreen === 'detail' && opponentConfig !== null)) && (
                <div className="section-card p-4 bg-white rounded-xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <h2 className="text-lg font-semibold text-slate-700">
                            {editMode === 'user'
                                ? '自分のポケモンを選択'
                                : opponentConfig?.id
                                    ? 'ポケモンを編集'
                                    : 'ポケモンを追加'}
                        </h2>
                        {/* Prominent close button — visible only in inline manage detail mode */}
                        {editMode === 'manage' && manageScreen === 'detail' && (
                            <button
                                onClick={() => resetOpponentForm()}
                                className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 border-2 border-red-300 text-red-500 hover:text-red-700 text-2xl font-bold transition-colors"
                                title="閉じる"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                    {editMode === 'user' ? (
                        <div className="flex flex-col sm:flex-row gap-4 items-end">
                            <div className="flex-grow w-full flex items-center gap-3">
                                {/* User Pokemon Icon */}
                                {currentConfig?.species && (
                                    <img
                                        key={currentConfig.species}
                                        src={getIconUrl(currentConfig.species)}
                                        alt={currentConfig.species}
                                        className="w-20 h-15 object-contain pixelated flex-shrink-0"
                                        title={t(currentConfig.species)}
                                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                    />
                                )}
                                {/* Autocomplete Combobox */}
                                <div className="flex-grow max-w-md">
                                    <AutocompleteInput
                                        value={selectedConfig}
                                        onChange={setSelectedConfig}
                                        onSelect={handleLoadUserPokemon}
                                        itemList={translatedSpeciesList}
                                        placeholder="ポケモン名を入力して選択"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleCalculate}
                                disabled={!currentConfig || isPending || !currentConfig.moves.some(m => m)}
                                className={`primary-action w-full sm:w-auto text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 active:scale-[.98] whitespace-nowrap ${!currentConfig || isPending || !currentConfig.moves.some(m => m)
                                    ? 'bg-slate-200 cursor-not-allowed opacity-50 text-slate-400'
                                    : 'bg-emerald-600 hover:bg-emerald-700'
                                    }`}
                            >
                                {isPending ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        計算しています…
                                    </span>
                                ) : 'この条件で一括計算'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3 w-full">
                            {/* Pokemon Search + Add Button Row (same layout as user mode) */}
                            <div className="flex flex-col sm:flex-row gap-4 items-end">
                                <div className="flex-grow w-full flex items-center gap-3">
                                    {/* Opponent Pokemon Icon */}
                                    {opponentConfig?.species && (
                                        <img
                                            key={opponentConfig.species}
                                            src={getIconUrl(opponentConfig.species)}
                                            alt={opponentConfig.species}
                                            className="w-20 h-15 object-contain pixelated flex-shrink-0"
                                            title={t(opponentConfig.species)}
                                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                        />
                                    )}
                                    <div className="flex-grow max-w-md">
                                        {editMode === 'manage' && manageScreen === 'detail' && opponentConfig?.id ? (
                                            <span className="text-lg font-bold text-slate-800">
                                                {t(opponentConfig!.species)}
                                            </span>
                                        ) : (
                                            <AutocompleteInput
                                                value={selectedOpponent}
                                                onChange={setSelectedOpponent}
                                                onSelect={handleLoadOpponent}
                                                itemList={translatedSpeciesList}
                                                placeholder="ポケモンを検索して追加..."
                                            />
                                        )}
                                    </div>
                                </div>
                                {/* In manage detail edit mode (has id), auto-save handles
                                    updates so no add/update button is needed. For new
                                    pokemon (no id), show "追加" button. */}
                                {!(editMode === 'manage' && manageScreen === 'detail' && opponentConfig?.id) && (
                                    <button
                                        onClick={handleAddCustomOpponent}
                                        disabled={!opponentConfig || !opponentConfig.species}
                                        className={`w-full sm:w-auto text-slate-900 font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 whitespace-nowrap ${!opponentConfig || !opponentConfig.species
                                            ? 'bg-slate-200 cursor-not-allowed opacity-50 text-slate-400'
                                            : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30'
                                            }`}
                                    >
                                        {saveMessage || '追加'}
                                    </button>
                                )}
                            </div>

                            {/* Remarks row. Box selector + update button are hidden in
                                manage detail mode (target box is already known, updates
                                are auto-saved). */}
                            <div className="flex flex-col sm:flex-row gap-2 items-stretch w-full overflow-hidden">
                                <input
                                    type="text"
                                    placeholder="備考 (メモを入力...)"
                                    value={opponentConfig?.remarks || ''}
                                    onChange={(e) => setOpponentConfig({ ...opponentConfig!, remarks: e.target.value })}
                                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none min-w-0"
                                />
                            </div>

                        </div>
                    )}
                </div>

            )}

            {/* Stats Slider Section (activeConfig) - For User and Opponent modes */}
            {activeConfig && (editMode !== 'manage' || (manageScreen === 'detail' && opponentConfig !== null)) && (
                <div className="section-card p-4 bg-white rounded-xl border border-slate-200 space-y-4">
                    <div className="flex flex-wrap justify-between items-center border-b border-slate-200 pb-2 gap-4">
                        <h3 className="text-lg font-semibold text-slate-700">
                            ステータス調整 ({editMode === 'user' ? '自分のポケモン' : '相手のポケモン'})
                            <span className={`ml-4 text-sm ${getTotalSPs() > 66 ? 'text-red-400' : 'text-gray-400'}`}>
                                合計SP: {getTotalSPs()}/66
                            </span>
                        </h3>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 min-w-0">
                        {/* Ability Selector */}
                        <div className="flex flex-col items-start space-y-1 min-w-0 overflow-hidden">
                            <span className="text-xs text-slate-500">特性</span>
                            <select
                                value={activeConfig.ability || ''}
                                onChange={(e) => updateActiveConfig({ ...activeConfig, ability: e.target.value })}
                                className="bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full max-w-full"
                            >
                                {availableAbilities.length > 0 ? (
                                    availableAbilities.map((ab, idx) => (
                                        <option key={`${ab}-${idx}`} value={ab}>{t(ab)}</option>
                                    ))
                                ) : (
                                    // Fallback if no list available yet
                                    <option value={activeConfig.ability}>{t(activeConfig.ability)}</option>
                                )}
                            </select>
                        </div>

                        {/* Item Selector */}
                        <div className="flex flex-col items-start space-y-1 min-w-0 overflow-hidden">
                            <span className="text-xs text-slate-500">持ち物</span>
                            <select
                                value={activeConfig.item || ''}
                                onChange={(e) => updateActiveConfig({ ...activeConfig, item: e.target.value })}
                                className="bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full max-w-full"
                            >
                                {(activeRule === 'z'
                                    ? ['--- Zクリスタル ---', ...Z_CRYSTAL_ITEMS.filter(i => i !== ''), '--- 通常の持ち物 ---', ...REFINED_ITEMS.filter(i => i !== '')]
                                    : activeRule === 'mega'
                                        // M-C rule: restricted to Champions-allowed items + single Mega Stone placeholder
                                        ? [
                                            '',
                                            '--- 道具 ---', ...M_A_TOOL_ITEMS,
                                            '--- きのみ ---', ...M_A_BERRY_ITEMS,
                                            '--- 半減きのみ ---', ...M_A_RESIST_BERRY_ITEMS,
                                            '--- メガストーン ---', MEGA_STONE_PLACEHOLDER,
                                        ]
                                        : REFINED_ITEMS
                                ).map((item, idx) => {
                                    const isHeader = item.startsWith('---');
                                    if (isHeader) return <option key={item + idx} value="" disabled style={{ color: '#94a3b8', fontWeight: 'bold' }}>{item.replace(/---/g, '').trim()}</option>;
                                    if (item === '') return <option key="none" value="">もちものなし</option>;
                                    return <option key={item} value={item}>{t(item)}</option>;
                                })}
                            </select>
                        </div>

                        {/* Tera Selector — テラスルールのみ表示 */}
                        {activeRule === 'tera' && (
                            <div className="flex flex-col items-start space-y-1">
                                <span className="text-xs text-slate-500">テラスタイプ</span>
                                <select
                                    value={
                                        activeConfig.species.includes('Terapagos') ? 'Stellar' : (activeConfig.teraType || 'Stellar')
                                    }
                                    onChange={(e) => updateActiveConfig({ ...activeConfig, teraType: e.target.value })}
                                    disabled={activeConfig.species.includes('Terapagos')}
                                    className={`bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full ${activeConfig.species.includes('Terapagos') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {TERA_TYPES.map((type) => (
                                        <option key={type} value={type}>{tType(type)}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Nature Selector */}
                        <div className="flex flex-col items-start space-y-1 min-w-0 overflow-hidden">
                            <span className="text-xs text-slate-500">性格</span>
                            <select
                                value={activeConfig.nature}
                                onChange={(e) => updateActiveConfig({ ...activeConfig, nature: e.target.value })}
                                className="bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full max-w-full"
                            >
                                {[
                                    // Neutral (no modifier)
                                    'Hardy', 'Docile', 'Serious', 'Bashful', 'Quirky',
                                    // A Up
                                    'Lonely', 'Adamant', 'Naughty', 'Brave',
                                    // B Up
                                    'Bold', 'Impish', 'Lax', 'Relaxed',
                                    // C Up
                                    'Modest', 'Mild', 'Rash', 'Quiet',
                                    // D Up
                                    'Calm', 'Gentle', 'Careful', 'Sassy',
                                    // S Up
                                    'Timid', 'Hasty', 'Jolly', 'Naive',
                                ].map(n => (
                                    <option key={n} value={n}>{t(n)}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Moves Section */}
                    <div className="border-t border-slate-200 pt-4">
                        <h4 className="text-sm font-bold text-slate-500 mb-2 flex items-center gap-2">
                            技構成
                            {isThinkingMoves && <span className="text-xs text-gray-500 animate-pulse">Loading learnset...</span>}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Array.from({ length: 4 }).map((_, index) => {
                                const move = activeConfig?.moves[index] || '';
                                // USER REQUEST: White color for all move labels (removed colored classes)

                                return (
                                    <div key={index} className="flex flex-col space-y-1 w-full">
                                        <span className={`text-xs font-bold text-slate-500`}>技{index + 1}</span>
                                        <AutocompleteInput
                                            value={move}
                                            onChange={(val) => {
                                                const newMoves = [...activeConfig.moves];
                                                while (newMoves.length <= index) newMoves.push("");
                                                newMoves[index] = val;
                                                updateActiveConfig({ ...activeConfig, moves: newMoves });
                                            }}
                                            onSelect={(val) => {
                                                const newMoves = [...activeConfig.moves];
                                                while (newMoves.length <= index) newMoves.push("");
                                                newMoves[index] = val;
                                                updateActiveConfig({ ...activeConfig, moves: newMoves });
                                            }}
                                            itemList={translatedMovesList}
                                        />
                                    </div>
                                )
                            })}
                        </div>
                        {/* Datalist removed */}
                    </div>

                    <div className="mb-4 pt-4 border-t border-slate-200">
                        <h4 className="text-sm font-bold text-slate-500 mb-2">ランク補正</h4>
                        <div className="grid grid-cols-5 gap-1 sm:gap-2 w-full">
                            {renderRankSelect('攻撃', 'atk')}
                            {renderRankSelect('防御', 'def')}
                            {renderRankSelect('特攻', 'spa')}
                            {renderRankSelect('特防', 'spd')}
                            {renderRankSelect('素早さ', 'spe')}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                        {renderStatSlider('HP', 'hp')}
                        {renderStatSlider('攻撃', 'atk')}
                        {renderStatSlider('防御', 'def')}
                        {renderStatSlider('特攻', 'spa')}
                        {renderStatSlider('特防', 'spd')}
                        {renderStatSlider('素早さ', 'spe')}
                    </div>
                </div>
            )}
        </>
    );
}
