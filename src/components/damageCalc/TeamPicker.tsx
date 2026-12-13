'use client';

import { getIconUrl } from './constants';
import type { CalculatorController } from './useDamageCalculator';

type Props = {
    controller: Pick<
        CalculatorController,
        'activeBox'
        | 'boxesState'
        | 'editMode'
        | 'editingBox'
        | 'getTeamFirstSpecies'
        | 'handleBackToTeamList'
        | 'handleDeleteTeamFromList'
        | 'handleNewTeamQuick'
        | 'handleSelectTeamForDetail'
        | 'handleSetActiveTeam'
        | 'manageScreen'
        | 'resetOpponentForm'
        | 'setTeamSearchText'
        | 'teamSearchText'
    >;
};

export default function TeamPicker({ controller }: Props) {
    const {
        activeBox,
        boxesState,
        editMode,
        editingBox,
        getTeamFirstSpecies,
        handleBackToTeamList,
        handleDeleteTeamFromList,
        handleNewTeamQuick,
        handleSelectTeamForDetail,
        handleSetActiveTeam,
        manageScreen,
        resetOpponentForm,
        setTeamSearchText,
        teamSearchText,
    } = controller;

    return (
        <>
            {/* Manage Mode UI */}
            {/* === SCREEN 1: Team picker (Showdown-style team list) === */}
            {editMode === 'manage' && manageScreen === 'list' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                    {/* Currently calculation-active team header */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <div className="text-xs text-slate-500 mb-1">計算に使うチーム</div>
                        <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
                            <span className="text-emerald-600">●</span>
                            <span className="truncate">{activeBox?.name ?? '(なし)'}</span>
                        </div>
                    </div>

                    {/* New team button + team search */}
                    <div className="flex gap-2 items-center">
                        <button
                            onClick={handleNewTeamQuick}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors whitespace-nowrap"
                        >
                            + 新規チーム
                        </button>
                        <input
                            type="text"
                            placeholder="チームを検索..."
                            value={teamSearchText}
                            onChange={(e) => setTeamSearchText(e.target.value)}
                            className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                    </div>

                    {/* Team list — click row → opens detail screen.
                        Active team gets a highlight, default team has no delete button. */}
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        {boxesState?.boxes
                            .filter(box => box.id === 'default' || !box.isDefault)
                            .filter(box => box.name.toLowerCase().includes(teamSearchText.toLowerCase()))
                            .map(box => {
                                const isActive = box.id === boxesState?.activeBoxId;
                                const previewSpecies = getTeamFirstSpecies(box, 6);
                                const totalCount = box.opponents.length;
                                return (
                                    <div key={box.id} className="flex items-center gap-2">
                                        {/* Card body — click opens detail */}
                                        <div
                                            onClick={() => handleSelectTeamForDetail(box.id)}
                                            className={`flex-1 p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between gap-2 ${isActive
                                                    ? 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100'
                                                    : 'bg-white border-slate-200 hover:bg-slate-50'
                                                }`}
                                        >
                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                {/* Pokemon icon row (up to 6) */}
                                                <div className="flex -space-x-1 flex-shrink-0">
                                                    {previewSpecies.length === 0 && (
                                                        <span className="text-xs text-slate-400 italic">(空)</span>
                                                    )}
                                                    {previewSpecies.map((sp, i) => (
                                                        <img
                                                            key={`${box.id}-icon-${i}`}
                                                            src={getIconUrl(sp)}
                                                            alt={sp}
                                                            className="w-7 h-7 object-contain pixelated"
                                                            loading="lazy"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).style.display = 'none';
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                                {/* Team name + count */}
                                                <div className="flex flex-col min-w-0">
                                                    <span className="font-bold text-slate-800 truncate">
                                                        {box.name}
                                                    </span>
                                                    <span className="text-xs text-slate-500">
                                                        {totalCount > 0 ? `${totalCount}匹` : '(空のチーム)'}
                                                    </span>
                                                </div>
                                            </div>
                                            {/* Activate button — inside the card */}
                                            <div className="flex-shrink-0">
                                                {isActive ? (
                                                    <span className="px-3 py-2 text-sm text-emerald-600 font-bold whitespace-nowrap">
                                                        ✓ 使用中
                                                    </span>
                                                ) : box.id === 'default' ? (
                                                    <span className="px-3 py-2 text-xs text-slate-400 whitespace-nowrap">
                                                        テンプレート専用
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleSetActiveTeam(box.id);
                                                        }}
                                                        className="px-4 py-2 text-sm bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors whitespace-nowrap shadow-sm"
                                                        title="このチームを計算に使う"
                                                    >
                                                        使う
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {/* Delete button — OUTSIDE the card to prevent accidental taps */}
                                        {!box.isDefault ? (
                                            <button
                                                onClick={() => handleDeleteTeamFromList(box.id)}
                                                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                                                title="チームを削除"
                                            >
                                                🗑
                                            </button>
                                        ) : (
                                            <div className="w-9 flex-shrink-0" />
                                        )}
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}

            {/* === SCREEN 2 TOP: back button + activate button ===
                The form panels (selection + stats) render right after this block
                when editing a pokemon, so the edit UI visually sits between the
                back button and the team name card. */}
            {editMode === 'manage' && manageScreen === 'detail' && editingBox && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                    {/* Top bar: bigger framed back button + activate button */}
                    <div className="flex items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-xl p-3 shadow-sm">
                        <button
                            onClick={() => {
                                resetOpponentForm();
                                handleBackToTeamList();
                            }}
                            className="flex items-center gap-2 px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-base font-bold rounded-lg transition-colors shadow-sm"
                        >
                            <span className="text-xl">←</span>
                            チーム一覧に戻る
                        </button>
                        {boxesState?.activeBoxId === editingBox.id ? (
                            <span className="px-3 py-2 text-sm text-emerald-600 font-semibold whitespace-nowrap">
                                ✓ 計算に使用中
                            </span>
                        ) : editingBox.id === 'default' ? (
                            <span className="px-3 py-2 text-xs text-slate-400 whitespace-nowrap">
                                テンプレート専用
                            </span>
                        ) : (
                            <button
                                onClick={() => handleSetActiveTeam(editingBox.id)}
                                className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold rounded-lg transition-colors whitespace-nowrap"
                            >
                                このチームを使う
                            </button>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
