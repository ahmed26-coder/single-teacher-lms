'use client';
import { useState, useRef } from 'react';
import { FileCheck2, FileUp, LoaderCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Button } from './ui/button';
import { authHeaders } from '@/lib/client-session';
import { cn } from '@/lib/utils';

export function FileUploader({
  kind,
  onChange,
  value,
  label,
  onDuration,
}: {
  kind: 'assignment' | 'receipt' | 'lesson' | 'sheet';
  onChange: (id: string) => void;
  value?: string;
  label?: string;
  onDuration?: (seconds: number) => void;
}) {
  const { t } = useApp();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const max = kind === 'lesson' ? 30 : 6;
  const accept =
    kind === 'lesson'
      ? 'video/mp4,video/webm'
      : kind === 'sheet'
        ? 'application/pdf'
        : 'image/png,image/jpeg,application/pdf';
  const upload = async (file?: File) => {
    if (!file || busy) return;
    if (file.size > max * 1024 * 1024 || !accept.split(',').includes(file.type)) {
      toast.error(t('حجم الملف أو نوعه غير مدعوم', 'File type or size is not supported'));
      return;
    }
    const form = new FormData();
    form.set('kind', kind);
    form.set('file', file);
    setBusy(true);
    try {
      const res = await fetch('/api/upload', { method: 'POST', credentials: 'include', headers: authHeaders(), body: form });
      if (!res.ok) throw Error();
      const out = await res.json();
      setName(file.name);
      onChange(out.id);
      if (kind === 'lesson' && onDuration) {
        const video = document.createElement('video');
        video.onloadedmetadata = () => {
          if (Number.isFinite(video.duration)) onDuration(Math.max(1, Math.ceil(video.duration)));
          URL.revokeObjectURL(video.src);
        };
        video.src = URL.createObjectURL(file);
      }
      toast.success(t('تم رفع الملف', 'File uploaded'));
    } catch {
      toast.error(
        t('لم يُقبل الملف، تأكّد من صيغته وأعد المحاولة.', 'Upload failed. Check your file and retry.'),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="stack gap-1">
      {label && <b className="text-sm">{label}</b>}
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        onChange={(e) => {
          void upload(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {value ? (
        <div className="between p-3 green rounded-xl min-w-0">
          <FileCheck2 size={21} />
          <span className="flex-1 truncate text-sm" dir="auto">
            {name || t('ملف مرفق', 'Attachment')}
          </span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t('إزالة', 'Remove')}
            onClick={() => {
              setName('');
              onChange('');
            }}
          >
            <X />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          className={cn(
            'flex items-center justify-center flex-col rounded-xl border-dashed border p-4 gap-1 hover:bg-wash border-primary/50 text-primary',
            over && 'bg-tint',
          )}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            void upload(e.dataTransfer.files?.[0]);
          }}
        >
          {busy ? <LoaderCircle className="animate-spin" /> : <FileUp />}
          <b className="text-sm">
            {busy ? t('جارٍ الرفع…', 'Uploading…') : t('اضغط أو اسحب الملف هنا', 'Choose a file or drop here')}
          </b>
          <small dir="ltr" className="text-muted">
            {kind === 'lesson' ? 'MP4 / WebM' : kind === 'sheet' ? 'PDF' : 'PDF / JPG / PNG'} · {max} MB
          </small>
        </button>
      )}
    </div>
  );
}
