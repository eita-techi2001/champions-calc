'use client';

import type { CalculatorController } from './useDamageCalculator';

type Props = {
    controller: Pick<
        CalculatorController,
        'copyToClipboard'
        | 'createBoxModalOpen'
        | 'exportModalOpen'
        | 'exportText'
        | 'handleCreateBox'
        | 'handleImportPokePaste'
        | 'handleRenameBox'
        | 'importModalOpen'
        | 'importText'
        | 'newBoxName'
        | 'renameBoxModalOpen'
        | 'setCreateBoxModalOpen'
        | 'setExportModalOpen'
        | 'setImportModalOpen'
        | 'setImportText'
        | 'setNewBoxName'
        | 'setRenameBoxModalOpen'
    >;
};

export default function BoxDialogs({ controller }: Props) {
    const {
        copyToClipboard,
        createBoxModalOpen,
        exportModalOpen,
        exportText,
        handleCreateBox,
        handleImportPokePaste,
        handleRenameBox,
        importModalOpen,
        importText,
        newBoxName,
        renameBoxModalOpen,
        setCreateBoxModalOpen,
        setExportModalOpen,
        setImportModalOpen,
        setImportText,
        setNewBoxName,
        setRenameBoxModalOpen,
    } = controller;

    return (
        <>
            {/* Create Box Modal */}
            {createBoxModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setCreateBoxModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">新しい相手チームを作成</h2>
                        <input
                            type="text"
                            value={newBoxName}
                            onChange={(e) => setNewBoxName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateBox()}
                            placeholder="チーム名を入力..."
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 mb-4"
                            autoFocus
                        />
                        {/* Rule picker hidden: only M-C is available right now, so we
                            always create boxes under the mega rule (default for newBoxRule). */}
                        <p className="text-xs text-slate-500 mb-4">
                            ルール: <span className="font-semibold text-slate-700">M-C</span>（現在M-Cルールのみ対応）
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setCreateBoxModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleCreateBox}
                                disabled={!newBoxName.trim()}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 rounded-lg transition-colors"
                            >
                                作成
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rename Box Modal */}
            {renameBoxModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setRenameBoxModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">相手チームの名前を変更</h2>
                        <input
                            type="text"
                            value={newBoxName}
                            onChange={(e) => setNewBoxName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleRenameBox()}
                            placeholder="新しいチーム名を入力..."
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 mb-4"
                            autoFocus
                        />
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setRenameBoxModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleRenameBox}
                                disabled={!newBoxName.trim()}
                                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                            >
                                変更
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Import PokePaste Modal */}
            {importModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setImportModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">PokePaste インポート</h2>
                        <p className="text-sm text-slate-500 mb-3">
                            PokePasteを貼り付けてください（日本語・英語対応）
                        </p>
                        <textarea
                            value={importText}
                            onChange={(e) => setImportText(e.target.value)}
                            placeholder={`例:\nIncineroar @ Assault Vest\nAbility: Intimidate\nLevel: 50\nTera Type: Grass\nEVs: 252 HP / 4 Atk / 252 SpD\nAdamant Nature\n- Fake Out\n- Flare Blitz\n- Knock Off\n- Parting Shot`}
                            className="w-full h-64 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 mb-4 resize-none"
                            autoFocus
                        />
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setImportModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleImportPokePaste}
                                disabled={!importText.trim()}
                                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-50 disabled:text-gray-500 text-slate-900 rounded-lg transition-colors"
                            >
                                インポート
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Export PokePaste Modal */}
            {exportModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setExportModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">エクスポート結果</h2>
                        <p className="text-sm text-slate-500 mb-3">
                            以下のテキストをコピーしてください（表示されているポケモンのみ）
                        </p>
                        <textarea
                            value={exportText}
                            readOnly
                            className="w-full h-64 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 mb-4 resize-none"
                            onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                        />
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setExportModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                閉じる
                            </button>
                            <button
                                onClick={() => copyToClipboard(exportText)}
                                className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-slate-900 rounded-lg transition-colors"
                            >
                                📋 クリップボードにコピー
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </>
    );
}
