'use client';
import { useRef, useState } from 'react';
import { Bold, Eye, Italic, List, Pencil } from 'lucide-react';
import { useApp } from './platform';
import { Button } from './ui/button';

// A small rich-text subset rendered as React text nodes, never untrusted HTML.
export function RichText({ value }: { value: string }) {
  return (
    <span className="whitespace-pre-wrap break-words">
      {value
        .split(/(\*\*[^*\n]+\*\*|_[^_\n]+_)/g)
        .map((s, i) =>
          s.startsWith('**') && s.endsWith('**') ? (
            <strong key={i}>{s.slice(2, -2)}</strong>
          ) : s.length > 2 && s.startsWith('_') && s.endsWith('_') ? (
            <em key={i}>{s.slice(1, -1)}</em>
          ) : (
            s
          ),
        )}
    </span>
  );
}
export function Editor({ value, set }: { value: string; set: (s: string) => void }) {
  const { t } = useApp();
  const area = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const format = (mark: string) => {
    const el = area.current;
    if (!el) return;
    const from = el.selectionStart,
      to = el.selectionEnd;
    const clip = value.slice(from, to) || t('النص', 'Text');
    const bullet = mark === '• ';
    const insert = bullet
      ? clip
          .split('\n')
          .map((line) => mark + line)
          .join('\n')
      : mark + clip + mark;
    set(value.slice(0, from) + insert + value.slice(to));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(from + mark.length, from + mark.length + clip.length);
    });
  };
  return (
    <div className="rounded-xl border bg-panel">
      <div className="row p-1.5 gap-1">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={preview}
          onClick={() => format('**')}
          aria-label={t('عريض', 'Bold')}
        >
          <Bold />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={preview}
          onClick={() => format('_')}
          aria-label={t('مائل', 'Italic')}
        >
          <Italic />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={preview}
          onClick={() => format('• ')}
          aria-label={t('قائمة', 'List')}
        >
          <List />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="ms-auto"
          onClick={() => setPreview(!preview)}
        >
          {preview ? <Pencil /> : <Eye />}
          {preview ? t('تحرير', 'Edit') : t('معاينة', 'Preview')}
        </Button>
      </div>
      {preview ? (
        <div className="bg-background rounded-xl p-4 min-h-36">
          <RichText value={value} />
        </div>
      ) : (
        <textarea
          className="control block"
          rows={6}
          required
          ref={area}
          maxLength={4000}
          value={value}
          placeholder={t('اكتب المحتوى هنا…', 'Write your content…')}
          onChange={(e) => set(e.target.value)}
        />
      )}
    </div>
  );
}
