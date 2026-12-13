import type { CalculationRow } from '@/types';
import { t, translateText } from '@/core/translator';

export interface CsvSection {
    title?: string;
    headers: string[];
    rows: CalculationRow[];
}

function escapeCsvCell(value: string): string {
    if (value == null) return '';
    const needsQuote = /[",\r\n]/.test(value);
    const escaped = value.replace(/"/g, '""');
    return needsQuote ? `"${escaped}"` : escaped;
}

// TSV cells: keep flat by collapsing tabs/newlines to spaces. Google Sheets
// pastes this cleanly without needing quote handling.
function escapeTsvCell(value: string): string {
    if (value == null) return '';
    return value.replace(/[\t\r\n]+/g, ' ');
}

function cellFor(header: string, row: CalculationRow): string {
    const raw = row?.[header];

    if (header === '相手') {
        const sp = row?._meta?.species;
        const display = raw == null ? '' : String(raw);
        if (sp) {
            const ja = t(sp);
            if (display.startsWith(sp)) return ja + display.slice(sp.length);
            return translateText(display);
        }
        return translateText(display);
    }

    if (raw == null) return '';
    return translateText(String(raw));
}

function buildText(
    sections: CsvSection[],
    separator: ',' | '\t',
    escapeFn: (v: string) => string,
): string {
    const lines: string[] = [];
    sections.forEach((section, idx) => {
        if (idx > 0) lines.push('');
        if (section.title) lines.push(escapeFn(`## ${section.title}`));
        lines.push(section.headers.map(escapeFn).join(separator));
        for (const row of section.rows) {
            const cells = section.headers.map(h => escapeFn(cellFor(h, row)));
            lines.push(cells.join(separator));
        }
    });
    return lines.join('\r\n');
}

function buildCsv(sections: CsvSection[]): string {
    return buildText(sections, ',', escapeCsvCell);
}

function buildTsv(sections: CsvSection[]): string {
    return buildText(sections, '\t', escapeTsvCell);
}

export function downloadCsv(filename: string, sections: CsvSection[]): void {
    if (!sections.some(s => s.rows && s.rows.length > 0)) return;
    const csv = buildCsv(sections);
    const BOM = '﻿';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

export async function copyTsv(sections: CsvSection[]): Promise<boolean> {
    if (!sections.some(s => s.rows && s.rows.length > 0)) return false;
    const tsv = buildTsv(sections);
    try {
        await navigator.clipboard.writeText(tsv);
        return true;
    } catch {
        try {
            const ta = document.createElement('textarea');
            ta.value = tsv;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return ok;
        } catch {
            return false;
        }
    }
}
