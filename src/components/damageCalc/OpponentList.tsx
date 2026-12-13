'use client';

import { t } from '@/core/translator';
import { getIconUrl } from './constants';
import type { CalculatorController } from './useDamageCalculator';

type Props = {
    controller: Pick<
        CalculatorController,
        'draggedGroupKey'
        | 'dropTargetGroupKey'
        | 'editMode'
        | 'editingBox'
        | 'editingExcludedIds'
        | 'editingOpponents'
        | 'filterText'
        | 'getOpponentGroupKey'
        | 'getVariantGroupIds'
        | 'handleDeleteOverride'
        | 'handleEditOpponent'
        | 'handleExportBox'
        | 'handleRenameTeamInline'
        | 'handleReorderOpponents'
        | 'manageScreen'
        | 'opponentConfig'
        | 'resetOpponentForm'
        | 'setDraggedGroupKey'
        | 'setDropTargetGroupKey'
        | 'setFilterText'
        | 'setImportModalOpen'
        | 'setIsAddingNew'
        | 'setOpponentConfig'
        | 'setTargetBoxId'
        | 'updateExcludedIds'
    >;
};

export default function OpponentList({ controller }: Props) {
    const {
        draggedGroupKey,
        dropTargetGroupKey,
        editMode,
        editingBox,
        editingExcludedIds,
        editingOpponents,
        filterText,
        getOpponentGroupKey,
        getVariantGroupIds,
        handleDeleteOverride,
        handleEditOpponent,
        handleExportBox,
        handleRenameTeamInline,
        handleReorderOpponents,
        manageScreen,
        opponentConfig,
        resetOpponentForm,
        setDraggedGroupKey,
        setDropTargetGroupKey,
        setFilterText,
        setImportModalOpen,
        setIsAddingNew,
        setOpponentConfig,
        setTargetBoxId,
        updateExcludedIds,
    } = controller;

    return (
        <>
            {/* === SCREEN 2 BOTTOM: team name + add buttons + pokemon list ===
                Positioned INSIDE the flex container after the form panels, so
                when a pokemon is being edited inline (manage detail mode with
                opponentConfig set), the edit form visually sits between the
                back button (Screen 2 Top, above) and the team name below. */}
            {editMode === 'manage' && manageScreen === 'detail' && editingBox && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                    {/* Editable team name (locked for default system team) */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <label className="block text-xs text-slate-500 mb-1">チーム名</label>
                        <input
                            type="text"
                            value={editingBox.name}
                            onChange={(e) => handleRenameTeamInline(editingBox.id, e.target.value)}
                            disabled={editingBox.isDefault}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-lg font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
                        />
                        {editingBox.isDefault && (
                            <p className="text-xs text-slate-400 mt-1">デフォルトチームは名前を変更できません</p>
                        )}
                    </div>

                    {/* Add pokemon + PokePaste import/export */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                        <button
                            onClick={() => {
                                resetOpponentForm();
                                setOpponentConfig({
                                    species: '', item: '', nature: 'Hardy', ability: '',
                                    evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                                    ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                                    ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                                    moves: ['', '', '', ''],
                                });
                                setTargetBoxId(editingBox.id);
                                setIsAddingNew(true);
                            }}
                            disabled={opponentConfig !== null && !opponentConfig?.id}
                            className={`w-full px-4 py-2 font-bold rounded-lg transition-colors ${opponentConfig !== null && !opponentConfig?.id
                                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                    : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                }`}
                        >
                            + 新規ポケモン追加
                        </button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                            <button
                                onClick={() => setImportModalOpen(true)}
                                className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors text-sm whitespace-nowrap overflow-hidden text-ellipsis"
                            >
                                PokePaste インポート
                            </button>
                            <button
                                onClick={() => handleExportBox('ja')}
                                className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors text-sm whitespace-nowrap overflow-hidden text-ellipsis"
                            >
                                エクスポート (日本語)
                            </button>
                            <button
                                onClick={() => handleExportBox('en')}
                                className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors text-sm whitespace-nowrap overflow-hidden text-ellipsis"
                            >
                                エクスポート (English)
                            </button>
                        </div>
                    </div>

                    {/* Pokemon list (filter + cards) */}
                    <div className="flex gap-4 items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex-grow relative group">
                            <input
                                type="text"
                                placeholder="リスト内を検索 (名前・持ち物・テラス)..."
                                value={filterText}
                                onChange={(e) => setFilterText(e.target.value)}
                                className="block w-full px-3 py-3 border border-slate-200 rounded-lg leading-5 bg-white text-slate-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 sm:text-lg transition-all shadow-inner"
                            />
                        </div>
                        <div className="text-sm font-medium text-slate-500 whitespace-nowrap bg-white px-3 py-2 rounded border border-slate-200">
                            <span className="text-slate-500 text-xs block text-center">HIT</span>
                            {(() => {
                                const seenGroups = new Set<string>();
                                const deduped = editingOpponents.filter(o => {
                                    const gid = o.groupId || `${o.species}|${o.ability}|${o.item}`;
                                    if (seenGroups.has(gid)) return false;
                                    seenGroups.add(gid);
                                    return true;
                                });
                                const filtered = deduped.filter(o =>
                                    (t(o.species) + (o.extraLabel || '') + t(o.item || '') + t(o.teraType || '')).toLowerCase().includes(filterText.toLowerCase())
                                );
                                return <>{filtered.length} <span className="text-xs">/ {deduped.length}</span></>;
                            })()}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[55vh] overflow-y-auto pr-2 custom-scrollbar">
                        {(() => {
                            const displayList = editingOpponents;
                            // Collapse variant groups for display: 1 entry per groupId.
                            // Toggling affects the whole group (all variants ON/OFF).
                            // Fallback to species|ability|item for legacy data without groupId.
                            const seenGroups = new Set<string>();
                            const dedupedList = displayList.filter(o => {
                                const gid = o.groupId || `${o.species}|${o.ability}|${o.item}`;
                                if (seenGroups.has(gid)) return false;
                                seenGroups.add(gid);
                                return true;
                            });

                            return dedupedList
                                .filter(o => (t(o.species) + (o.extraLabel || '') + t(o.item || '') + t(o.teraType || '')).toLowerCase().includes(filterText.toLowerCase()))
                                .map(o => {
                                    const groupIds = getVariantGroupIds(o.id ?? '');
                                    const isExcluded = groupIds.some(id => editingExcludedIds.includes(id));
                                    const groupKey = getOpponentGroupKey(o);
                                    const isDragging = draggedGroupKey === groupKey;
                                    const isDropTarget = dropTargetGroupKey === groupKey && draggedGroupKey !== null && draggedGroupKey !== groupKey;
                                    return (
                                        <div
                                            key={o.id}
                                            draggable
                                            onDragStart={(e) => {
                                                setDraggedGroupKey(groupKey);
                                                e.dataTransfer.effectAllowed = 'move';
                                            }}
                                            onDragOver={(e) => {
                                                if (!draggedGroupKey || draggedGroupKey === groupKey) return;
                                                e.preventDefault();
                                                e.dataTransfer.dropEffect = 'move';
                                                if (dropTargetGroupKey !== groupKey) setDropTargetGroupKey(groupKey);
                                            }}
                                            onDragLeave={(e) => {
                                                const next = e.relatedTarget as Node | null;
                                                if (next && (e.currentTarget as Node).contains(next)) return;
                                                if (dropTargetGroupKey === groupKey) setDropTargetGroupKey(null);
                                            }}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                if (draggedGroupKey && draggedGroupKey !== groupKey) {
                                                    handleReorderOpponents(draggedGroupKey, groupKey);
                                                }
                                                setDraggedGroupKey(null);
                                                setDropTargetGroupKey(null);
                                            }}
                                            onDragEnd={() => {
                                                setDraggedGroupKey(null);
                                                setDropTargetGroupKey(null);
                                            }}
                                            className={`p-3 rounded-lg border transition-all duration-200 flex items-center justify-between group cursor-grab active:cursor-grabbing ${isExcluded ? 'bg-slate-50 border-slate-200 text-slate-400' : 'bg-white border-slate-300 text-slate-800'} ${isDragging ? 'opacity-40' : ''} ${isDropTarget ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}`}
                                        >
                                            <div className="flex items-center gap-3 overflow-hidden cursor-pointer flex-grow"
                                                onClick={() => {
                                                    // Toggle entire variant group (発動+未発動 together)
                                                    updateExcludedIds(prev =>
                                                        groupIds.some(id => prev.includes(id))
                                                            ? prev.filter(i => !groupIds.includes(i))
                                                            : [...prev, ...groupIds]
                                                    );
                                                }}
                                            >
                                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${!isExcluded ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}`}>
                                                    {!isExcluded && <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                                </div>
                                                <div className="flex-shrink-0 mr-3">
                                                    <img
                                                        src={getIconUrl(o.species)}
                                                        alt={o.species}
                                                        className="w-8 h-8 object-contain pixelated"
                                                        loading="lazy"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                                <div className="flex flex-col truncate">
                                                    <span className="font-bold truncate">{t(o.species)} <span className="text-xs font-normal opacity-70">{o.extraLabel}</span></span>
                                                    <span className="text-[10px] opacity-60 truncate">{t(o.item || 'No Item')} / {t(o.ability)}</span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditOpponent(o);
                                                    }}
                                                    className="w-8 h-8 flex items-center justify-center rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                                                    title="Edit configuration"
                                                >
                                                    ✎
                                                </button>
                                                {o.id?.includes('-custom-') && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (confirm('Delete custom opponent?')) handleDeleteOverride(o.id ?? '');
                                                        }}
                                                        className="w-8 h-8 flex items-center justify-center rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                                                        title="Delete"
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                });
                        })()}
                    </div>
                </div>
            )}
        </>
    );
}
