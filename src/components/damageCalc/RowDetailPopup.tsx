'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { t, toEnglish, translateText } from '@/core/translator';
import { getIconUrl, getItemIconUrl, getTypeIconUrl } from './constants';

const RowDetailPopup = ({ row, onClose }: { row: any; onClose: () => void }) => {
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handleEscape);
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', handleEscape); document.body.style.overflow = ''; };
    }, [onClose]);

    const species = row._meta?.species;
    const oppTera = toEnglish(String(row['相手テラスタル'] || '-'));
    const oppItem = toEnglish(String(row['相手持ち物'] || '-'));
    const teraUrl = oppTera !== '-' ? getTypeIconUrl(oppTera) : null;
    const itemUrl = oppItem !== '-' ? getItemIconUrl(oppItem) : null;

    const hiddenKeys = new Set(['_meta', '相手']);
    const priorityKeys = ['必要実数値', '必要SP'];
    const bottomKeys = new Set(['特化', '結果2', '無補正32SP', '結果3']);
    const allFields = Object.entries(row).filter(([k]) => !hiddenKeys.has(k) && !k.startsWith('_'));
    const fields = [
        ...allFields.filter(([k]) => priorityKeys.includes(k)),
        ...allFields.filter(([k]) => !priorityKeys.includes(k) && !bottomKeys.has(k)),
        ...allFields.filter(([k]) => bottomKeys.has(k)),
    ];

    return createPortal(
        <>
            <div className="fixed inset-0 bg-black/60 z-[200]" onClick={onClose} />
            <div className="fixed inset-0 z-[201] flex items-center justify-center p-4 pointer-events-none">
                <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xs max-h-[85vh] overflow-y-auto pointer-events-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
                    <div className="sticky top-0 bg-white border-b border-slate-200 p-3 flex items-center justify-between z-10">
                        <div className="flex items-center gap-2">
                            {species && (
                                <img src={getIconUrl(species)} alt={species} className="w-14 h-10 object-contain pixelated"
                                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                            )}
                            <div>
                                <div className="font-bold text-slate-900 text-sm">{row['相手'] || t(species)}</div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    {teraUrl && <img src={teraUrl} alt={oppTera} className="w-10 h-5 object-contain" />}
                                    {itemUrl && <img src={itemUrl} alt={oppItem} className="w-6 h-6 object-contain" />}
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-slate-900 text-xl w-8 h-8 flex items-center justify-center">✕</button>
                    </div>
                    <div className="p-3 space-y-1.5">
                        {fields.map(([key, val]) => {
                            const strVal = String(val ?? '-');
                            if (!strVal || strVal === '-' || strVal === '') return null;
                            return (
                                <div key={key} className="flex justify-between items-start gap-2 py-1 border-b border-slate-200/40 last:border-b-0">
                                    <span className="text-xs text-slate-500 shrink-0">{translateText(key)}</span>
                                    <span className="text-sm text-slate-900 text-right">{translateText(strVal)}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>,
        document.body
    );
};

export default RowDetailPopup;
