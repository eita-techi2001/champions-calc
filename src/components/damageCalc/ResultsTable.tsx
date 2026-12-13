'use client';

import type { CalculationRow } from '@/types';

import { t, toEnglish, translateText } from '@/core/translator';
import { memo, useState } from 'react';
import { getIconUrl, getItemIconUrl, getTypeIconUrl } from './constants';
import RowDetailPopup from './RowDetailPopup';

const ResultsTable = memo(function ResultsTable({ headers, rows, highlightEfficient }: { headers: string[], rows: CalculationRow[], highlightEfficient?: boolean }) {
    const [pagination, setPagination] = useState({ rows, limit: 50 });
    const [popupRow, setPopupRow] = useState<CalculationRow | null>(null);

    const displayLimit = pagination.rows === rows ? pagination.limit : 50;
    if (pagination.rows !== rows) {
        setPagination({ rows, limit: 50 });
    }

    if (!rows || rows.length === 0) {
        return <div className="text-center py-8 text-gray-500">No results found.</div>;
    }

    const visibleRows = rows.slice(0, displayLimit);
    const hasMore = displayLimit < rows.length;

    const handleShowMore = () => {
        setPagination({ rows, limit: Math.min(displayLimit + 50, rows.length) });
    };

    const handleShowAll = () => {
        setPagination({ rows, limit: rows.length });
    };

    const renderCell = (header: string, val: string, row: CalculationRow) => {
        if (header.includes('持ち物')) {
            const eng = toEnglish(val);
            const url = getItemIconUrl(eng);
            if (url) return <img src={url} alt={val} className="w-7 h-7 object-contain mx-auto" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />;
        }
        if (header.includes('テラスタル')) {
            const eng = toEnglish(val);
            const url = getTypeIconUrl(eng);
            if (url) return <img src={url} alt={val} className="w-10 h-5 object-contain mx-auto" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />;
        }
        if (header === '相手' && row._meta?.species) {
            const oppTera = toEnglish(String(row['相手テラスタル'] || '-'));
            const oppItem = toEnglish(String(row['相手持ち物'] || '-'));
            const teraUrl = getTypeIconUrl(oppTera);
            const itemUrl = getItemIconUrl(oppItem);

            return (
                <div className="flex items-center gap-1 cursor-pointer hover:opacity-80 active:opacity-60"
                    onClick={() => setPopupRow(row)}>
                    <img
                        src={getIconUrl(row._meta.species)}
                        alt={val}
                        className="w-12 h-9 object-contain pixelated"
                        title={t(row._meta.species)}
                        loading="lazy"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    <div className="flex flex-col items-center gap-0.5 opacity-80">
                        {teraUrl && (
                            <img
                                src={teraUrl}
                                alt={oppTera}
                                className="w-8 h-4 object-contain"
                                title={`Tera: ${oppTera}`}
                                loading="lazy"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                        )}
                        {itemUrl && (
                            <img
                                src={itemUrl}
                                alt={oppItem}
                                className="w-5 h-5 object-contain"
                                title={`Item: ${oppItem}`}
                                loading="lazy"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                        )}
                    </div>
                </div>
            );
        }
        return translateText(String(val));
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="min-w-max divide-y divide-slate-100 table-auto w-full">
                    <thead>
                        <tr>
                            {headers.map((h) => (
                                <th key={h} className="px-2 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50 sticky top-0 whitespace-nowrap border-b border-slate-200">
                                    {translateText(h)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                        {visibleRows.map((row, idx) => (
                            <tr key={idx} className={`hover:bg-slate-50 transition-colors ${highlightEfficient && row['最良合計'] !== '-' ? 'bg-emerald-50' : ''}`}>
                                {headers.map((h) => (
                                    <td key={h} className="px-2 py-3 text-sm text-slate-800 whitespace-nowrap border-r border-slate-100 last:border-r-0">
                                        <div className="flex justify-center items-center h-full">
                                            {renderCell(h, String(row[h]), row)}
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {hasMore && (
                <div className="flex gap-4 justify-center">
                    <button
                        onClick={handleShowMore}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded text-sm transition-colors"
                    >
                        Show More (Remaining: {rows.length - displayLimit})
                    </button>
                    <button
                        onClick={handleShowAll}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded text-sm transition-colors"
                    >
                        Show All
                    </button>
                </div>
            )}
            {popupRow && <RowDetailPopup row={popupRow} onClose={() => setPopupRow(null)} />}
        </div>
    );
});

export default ResultsTable;
