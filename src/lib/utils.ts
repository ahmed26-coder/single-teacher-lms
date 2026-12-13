import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values));
}
export const clock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const trimSearch = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/gu, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
export const safePath = (v: string | null, fallback = '/student') =>
  v && /^\/[a-z0-9?&=/%_#.-]*$/i.test(v) && !v.startsWith('//') ? v : fallback;
export function download(content: string, filename: string, type = 'text/plain;charset=utf-8') {
  const a = document.createElement('a');
  a.download = filename;
  a.href = URL.createObjectURL(new Blob(['\ufeff' + content], { type }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function exportCsv(headers: string[], rows: (string | number)[][], filename: string) {
  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map(
          (field) =>
            '"' +
            String(field)
              .replace(/^([=+@\-\t\r])/g, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n');
  download(csv, filename, 'text/csv;charset=utf-8');
}
