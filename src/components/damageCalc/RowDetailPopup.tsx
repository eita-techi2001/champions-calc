'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { t, toEnglish, translateText } from '@/core/translator';
import { getIconUrl, getItemIconUrl, getTypeIconUrl } from './constants';

type Pattern = 'attack' | 'defense' | 'offLine' | 'defLine';

// One entry to render in the popup body. Either a section heading or a
// label/value row.
type Entry =
    | { type: 'heading'; text: string }
    | { type: 'field'; label: string; value: string };

const detectPattern = (row: any): Pattern => {
    if ('結果2' in row || '結果3' in row) return 'defLine';
    if ('H1' in row || 'H32' in row || 'HB/HD特化' in row) return 'offLine';
    if ('HP実数' in row) return 'defense';
    return 'attack';
};

const isMeaningful = (v: any): boolean => {
    if (v === null || v === undefined) return false;
    const s = String(v);
    return s !== '' && s !== '-';
};

const pushField = (entries: Entry[], row: any, key: string, labelOverride?: string) => {
    if (!(key in row)) return;
    const v = row[key];
    if (!isMeaningful(v)) return;
    entries.push({ type: 'field', label: labelOverride ?? key, value: String(v) });
};

const buildEntries = (row: any, pattern: Pattern): Entry[] => {
    const entries: Entry[] = [];

    if (pattern === 'attack') {
        // こちらが攻撃 → 技・結果・自分実数値・相手の耐久情報
        const order = ['技', 'ダメージ', '確定数', '自分実数値', '相手HP', '相手防御実数',
            '自分持ち物', '自分特性', '相手特性', '自分テラスタル', '相手テラスタル',
            '相手持ち物', '場の状態', '備考'];
        for (const k of order) pushField(entries, row, k);
        return entries;
    }

    if (pattern === 'defense') {
        // 相手の攻撃を受ける → 技・結果・自分耐久・相手攻撃
        const order = ['技', 'ダメージ', '確定数', 'HP実数', '防御実数', '特防実数',
            '相手攻撃実数', '自分持ち物', '自分特性', '相手特性', '自分テラスタル',
            '相手テラスタル', '相手持ち物', '場の状態', '備考'];
        for (const k of order) pushField(entries, row, k);
        return entries;
    }

    if (pattern === 'offLine') {
        // 攻撃ライン → 必要実数値/SP・相手耐久・各ティア
        const order = ['必要実数値', '必要SP', '技', '相手HP', '相手耐久',
            'H1', 'H32', 'HB/HD特化',
            '自分持ち物', '自分特性', '相手特性', '自分テラスタル', '相手テラスタル',
            '相手持ち物', '場の状態', '備考'];
        for (const k of order) pushField(entries, row, k);
        return entries;
    }

    // defLine — ティア別にセクション化
    pushField(entries, row, '必要実数値');
    pushField(entries, row, '技');
    pushField(entries, row, 'HP実数');
    pushField(entries, row, '防御実数');
    pushField(entries, row, '特防実数');

    // 登録値ティア
    const hasRegistered = isMeaningful(row['必要SP']) || isMeaningful(row['BD振り']);
    if (hasRegistered) {
        entries.push({ type: 'heading', text: '登録値' });
        pushField(entries, row, '必要SP', 'H振り');
        pushField(entries, row, 'BD振り');
    }

    // 特化ティア
    const hasSpec = isMeaningful(row['特化']) || isMeaningful(row['結果2']) || isMeaningful(row['BD振り2']);
    if (hasSpec) {
        entries.push({ type: 'heading', text: '特化' });
        pushField(entries, row, '特化', '攻撃実数');
        pushField(entries, row, '結果2', 'H振り');
        pushField(entries, row, 'BD振り2', 'BD振り');
    }

    // 準特化(無補正32SP)ティア
    const hasSemi = isMeaningful(row['無補正32SP']) || isMeaningful(row['結果3']) || isMeaningful(row['BD振り3']);
    if (hasSemi) {
        entries.push({ type: 'heading', text: '準特化(無補正32SP)' });
        pushField(entries, row, '無補正32SP', '攻撃実数');
        pushField(entries, row, '結果3', 'H振り');
        pushField(entries, row, 'BD振り3', 'BD振り');
    }

    // フッター
    pushField(entries, row, '自分持ち物');
    pushField(entries, row, '自分特性');
    pushField(entries, row, '自分テラスタル');
    pushField(entries, row, '相手テラスタル');
    pushField(entries, row, '相手持ち物');
    pushField(entries, row, '場の状態');
    pushField(entries, row, '備考');
    return entries;
};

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

    const pattern = detectPattern(row);
    const entries = buildEntries(row, pattern);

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
                    <div className="p-3">
                        {entries.map((entry, idx) => {
                            if (entry.type === 'heading') {
                                return (
                                    <div key={idx} className="mt-3 mb-1 first:mt-0 px-2 py-1 bg-slate-100 rounded text-xs font-semibold text-slate-600 uppercase tracking-wide">
                                        {entry.text}
                                    </div>
                                );
                            }
                            return (
                                <div key={idx} className="flex justify-between items-start gap-2 py-1 border-b border-slate-200/40 last:border-b-0">
                                    <span className="text-xs text-slate-500 shrink-0">{translateText(entry.label)}</span>
                                    <span className="text-sm text-slate-900 text-right">{translateText(entry.value)}</span>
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
