'use client';

import { useState, useEffect } from 'react';
import { t } from '@/core/translator';
import { hiraganaToKatakana } from './constants';

const AutocompleteInput = ({ value, onChange, onSelect, itemList, placeholder, autoFocus }: {
    value: string,
    onChange: (val: string) => void,
    onSelect: (val: string) => void,
    itemList: string[],
    placeholder?: string,
    autoFocus?: boolean
}) => {
    const [show, setShow] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const LIMIT = 2000;

    useEffect(() => {
        if (show) {
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = '';
            };
        }
    }, [show]);

    useEffect(() => {
        if (!show && !value) {
            setSuggestions([]);
            return;
        }
        const lower = value.toLowerCase();
        const kata = hiraganaToKatakana(value);
        const filtered = itemList.filter(item => {
            const label = t(item);
            if (!value) return true;
            return (
                item.toLowerCase().includes(lower) ||
                label.includes(value) ||
                label.includes(kata)
            );
        }).slice(0, LIMIT);
        setSuggestions(filtered);
    }, [value, itemList, show]);

    return (
        <div className="relative w-full" style={{ zIndex: show ? 1000 : 'auto' }}>
            <input
                type="text"
                value={value}
                onChange={(e) => {
                    onChange(e.target.value);
                    setShow(true);
                }}
                onFocus={() => {
                    setShow(true);
                    if (suggestions.length === 0 && !value) setSuggestions(itemList.slice(0, LIMIT));
                }}
                onBlur={() => setTimeout(() => setShow(false), 200)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        onSelect(value);
                        setShow(false);
                        (e.target as HTMLInputElement).blur();
                    }
                }}
                placeholder={placeholder}
                autoFocus={autoFocus}
                className="block w-full rounded-lg border border-slate-200 bg-white text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none sm:text-sm py-3 px-4 transition-colors"
            />
            {show && (
                <>
                    <div className="fixed inset-0 z-[100] bg-transparent" onClick={() => setShow(false)} />
                    <ul
                        className="absolute z-[101] w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-md overscroll-contain"
                        style={{ maxHeight: '350px', overflowY: 'auto' }}
                    >
                        {suggestions.length > 0 ? (
                            suggestions.map(s => (
                                <li
                                    key={s}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onSelect(t(s));
                                        setShow(false);
                                    }}
                                    className="px-4 py-2 hover:bg-slate-50 cursor-pointer text-sm text-gray-800 border-b border-slate-100 last:border-0"
                                >
                                    {t(s)} <span className="text-xs text-slate-500">({s})</span>
                                </li>
                            ))
                        ) : (
                            <li className="px-4 py-2 text-slate-500 text-sm bg-white">No matches</li>
                        )}
                    </ul>
                </>
            )}
        </div>
    );
};

export default AutocompleteInput;
