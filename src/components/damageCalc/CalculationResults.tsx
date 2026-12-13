'use client';

import type { CsvSection } from '@/lib/csvExport';

import { copyTsv, downloadCsv } from '@/lib/csvExport';
import { HEADERS_ATTACK, HEADERS_DEF_LINE_PHYS, HEADERS_DEF_LINE_SPEC, HEADERS_DEF_PHYS, HEADERS_DEF_SPEC, HEADERS_OFF_LINE, withRemarks } from './constants';
import ResultsTable from './ResultsTable';
import type { CalculatorController } from './useDamageCalculator';

type Props = {
    controller: Pick<
        CalculatorController,
        'activeTab'
        | 'calcSettings'
        | 'copyStatus'
        | 'defLinePhysSortOrder'
        | 'defLineSpecSortOrder'
        | 'offLineSortOrder'
        | 'results'
        | 'setActiveTab'
        | 'setCopyStatus'
        | 'setDefLinePhysSortOrder'
        | 'setDefLineSpecSortOrder'
        | 'setOffLineSortOrder'
        | 'sortedDefLinePhys'
        | 'sortedDefLineSpec'
        | 'sortedOffensiveLines'
    >;
};

export default function CalculationResults({ controller }: Props) {
    const {
        activeTab,
        calcSettings,
        copyStatus,
        defLinePhysSortOrder,
        defLineSpecSortOrder,
        offLineSortOrder,
        results,
        setActiveTab,
        setCopyStatus,
        setDefLinePhysSortOrder,
        setDefLineSpecSortOrder,
        setOffLineSortOrder,
        sortedDefLinePhys,
        sortedDefLineSpec,
        sortedOffensiveLines,
    } = controller;

    if (!results) return null;

    const doCopy = async (sections: CsvSection[]) => {
        const ok = await copyTsv(sections);
        setCopyStatus(ok ? 'コピーしました' : 'コピー失敗');
        setTimeout(() => setCopyStatus(''), 1500);
    };
    const doDownload = (filename: string, sections: CsvSection[]) => {
        downloadCsv(filename, sections);
    };

    return (
        <section className="results-section space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500" aria-labelledby="results-heading">
            <div className="flex items-end justify-between gap-4">
                <div>
                    <p className="eyebrow">STEP 3</p>
                    <h2 id="results-heading" className="text-2xl sm:text-3xl font-black text-slate-950">計算結果</h2>
                </div>
                <span className="text-xs text-slate-500">タブを切り替えて比較できます</span>
            </div>
            {copyStatus && (
                <div className="text-xs text-emerald-600 text-right">{copyStatus}</div>
            )}
            {/* Tabs */}
            <div className="flex space-x-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
                {(['attack', 'defense', 'offensiveLine', 'defenseLine'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`w-full rounded-lg py-2.5 text-sm font-medium leading-5 focus:outline-none transition-colors ${activeTab === tab
                            ? 'bg-white text-slate-700 shadow-sm font-bold border border-slate-200'
                            : 'text-slate-500 hover:bg-white/80 hover:text-slate-800'
                            }`}
                    >
                        {tab === 'attack' ? '攻撃側' : tab === 'defense' ? '防御側' : tab === 'offensiveLine' ? '攻撃ライン' : '防御ライン'}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto min-w-full">
                    {activeTab === 'attack' && (
                        <div>
                            <div className="flex justify-end gap-2 mb-2">
                                <button
                                    type="button"
                                    onClick={() => doCopy([{
                                        headers: withRemarks(HEADERS_ATTACK, calcSettings.showRemarks || false),
                                        rows: results.attack || [],
                                    }])}
                                    className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                >
                                    コピー (スプシ用)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => doDownload('attack.csv', [{
                                        headers: withRemarks(HEADERS_ATTACK, calcSettings.showRemarks || false),
                                        rows: results.attack || [],
                                    }])}
                                    className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                >
                                    CSV出力
                                </button>
                            </div>
                            <ResultsTable
                                headers={withRemarks(HEADERS_ATTACK, calcSettings.showRemarks || false)}
                                rows={results.attack}
                            />
                        </div>
                    )}
                    {activeTab === 'defense' && (
                        <div className="space-y-8">
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">物理</h3>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => doCopy([{
                                                headers: withRemarks(HEADERS_DEF_PHYS, calcSettings.showRemarks || false),
                                                rows: results.defense?.physical || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            コピー (スプシ用)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => doDownload('defense_physical.csv', [{
                                                headers: withRemarks(HEADERS_DEF_PHYS, calcSettings.showRemarks || false),
                                                rows: results.defense?.physical || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            CSV出力
                                        </button>
                                    </div>
                                </div>
                                <ResultsTable
                                    headers={withRemarks(HEADERS_DEF_PHYS, calcSettings.showRemarks || false)}
                                    rows={results.defense.physical}
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">特殊</h3>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => doCopy([{
                                                headers: withRemarks(HEADERS_DEF_SPEC, calcSettings.showRemarks || false),
                                                rows: results.defense?.special || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            コピー (スプシ用)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => doDownload('defense_special.csv', [{
                                                headers: withRemarks(HEADERS_DEF_SPEC, calcSettings.showRemarks || false),
                                                rows: results.defense?.special || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            CSV出力
                                        </button>
                                    </div>
                                </div>
                                <ResultsTable
                                    headers={withRemarks(HEADERS_DEF_SPEC, calcSettings.showRemarks || false)}
                                    rows={results.defense.special}
                                />
                            </div>
                        </div>
                    )}
                    {activeTab === 'offensiveLine' && (
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">火力ライン</h3>
                                <select
                                    value={offLineSortOrder}
                                    onChange={(e) => setOffLineSortOrder(e.target.value as 'default' | 'asc' | 'desc')}
                                    className="px-2 py-1 text-sm bg-white border border-slate-200 rounded text-gray-600"
                                >
                                    <option value="default">デフォルト</option>
                                    <option value="asc">実数値が小さい順</option>
                                    <option value="desc">実数値が大きい順</option>
                                </select>
                                <div className="ml-auto flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => doCopy([{
                                            headers: withRemarks(HEADERS_OFF_LINE, calcSettings.showRemarks || false),
                                            rows: sortedOffensiveLines || [],
                                        }])}
                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                    >
                                        コピー (スプシ用)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => doDownload('offensive_line.csv', [{
                                            headers: withRemarks(HEADERS_OFF_LINE, calcSettings.showRemarks || false),
                                            rows: sortedOffensiveLines || [],
                                        }])}
                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                    >
                                        CSV出力
                                    </button>
                                </div>
                            </div>
                            <p className="text-sm text-slate-500 mb-4 ml-2">
                                必要なSP (例: 確1: C32↑ / 確2: A24 / ↑ は性格補正)
                            </p>
                            <ResultsTable
                                headers={withRemarks(HEADERS_OFF_LINE, calcSettings.showRemarks || false)}
                                rows={sortedOffensiveLines}
                            />
                        </div>
                    )}
                    {activeTab === 'defenseLine' && (
                        <div className="space-y-8">
                            <div>
                                <div className="flex items-center gap-3 mb-4">
                                    <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">物理ライン</h3>
                                    <select
                                        value={defLinePhysSortOrder}
                                        onChange={(e) => setDefLinePhysSortOrder(e.target.value as 'default' | 'asc' | 'desc')}
                                        className="px-2 py-1 text-sm bg-white border border-slate-200 rounded text-gray-600"
                                    >
                                        <option value="default">デフォルト</option>
                                        <option value="asc">実数値が小さい順</option>
                                        <option value="desc">実数値が大きい順</option>
                                    </select>
                                    <div className="ml-auto flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => doCopy([{
                                                headers: withRemarks(HEADERS_DEF_LINE_PHYS, calcSettings.showRemarks || false),
                                                rows: sortedDefLinePhys || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            コピー (スプシ用)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => doDownload('defense_line_physical.csv', [{
                                                headers: withRemarks(HEADERS_DEF_LINE_PHYS, calcSettings.showRemarks || false),
                                                rows: sortedDefLinePhys || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            CSV出力
                                        </button>
                                    </div>
                                </div>
                                <ResultsTable
                                    headers={withRemarks(HEADERS_DEF_LINE_PHYS, calcSettings.showRemarks || false)}
                                    rows={sortedDefLinePhys}
                                    highlightEfficient
                                />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-4">
                                    <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">特殊ライン</h3>
                                    <select
                                        value={defLineSpecSortOrder}
                                        onChange={(e) => setDefLineSpecSortOrder(e.target.value as 'default' | 'asc' | 'desc')}
                                        className="px-2 py-1 text-sm bg-white border border-slate-200 rounded text-gray-600"
                                    >
                                        <option value="default">デフォルト</option>
                                        <option value="asc">実数値が小さい順</option>
                                        <option value="desc">実数値が大きい順</option>
                                    </select>
                                    <div className="ml-auto flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => doCopy([{
                                                headers: withRemarks(HEADERS_DEF_LINE_SPEC, calcSettings.showRemarks || false),
                                                rows: sortedDefLineSpec || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            コピー (スプシ用)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => doDownload('defense_line_special.csv', [{
                                                headers: withRemarks(HEADERS_DEF_LINE_SPEC, calcSettings.showRemarks || false),
                                                rows: sortedDefLineSpec || [],
                                            }])}
                                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                        >
                                            CSV出力
                                        </button>
                                    </div>
                                </div>
                                <ResultsTable
                                    headers={withRemarks(HEADERS_DEF_LINE_SPEC, calcSettings.showRemarks || false)}
                                    rows={sortedDefLineSpec}
                                    highlightEfficient
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
