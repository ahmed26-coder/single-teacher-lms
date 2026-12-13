'use client';
import { useState, type ReactNode } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { grades } from '@/lib/model';

export function useSave() {
  const { act, t } = useApp();
  const [busy, setBusy] = useState(false);
  const save = async (action: string, fields: Record<string, unknown>, message?: string) => {
    if (busy) return null;
    setBusy(true);
    const result = await act(action, fields);
    setBusy(false);
    if (result) toast.success(message || t('تم حفظ التغييرات', 'Changes saved'));
    return result;
  };
  return { save, busy };
}
export function Confirm({
  label,
  children,
  onConfirm,
  danger = false,
  disabled = false,
}: {
  label: string;
  children: ReactNode;
  onConfirm: () => Promise<unknown>;
  danger?: boolean;
  disabled?: boolean;
}) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Button
        type="button"
        size="sm"
        variant={danger ? 'danger' : 'soft'}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={label}>
        <p className="text-body mb-6">{children}</p>
        <div className="row">
          <Button
            variant={danger ? 'danger' : 'default'}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onConfirm();
              setBusy(false);
              setOpen(false);
            }}
          >
            {danger ? <Trash2 /> : <Check />}
            {t('تأكيد', 'Confirm')}
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>
            {t('إلغاء', 'Cancel')}
          </Button>
        </div>
      </Modal>
    </>
  );
}
export function Remove({
  id,
  type,
}: {
  id: string;
  type: 'events' | 'posts' | 'questions' | 'codes' | 'packs' | 'assignments' | 'assistants' | 'exams';
}) {
  const { t } = useApp();
  const { save } = useSave();
  return (
    <Confirm label={t('حذف', 'Delete')} danger onConfirm={() => save('remove', { id, type })}>
      {t('هل تريد حذف هذا العنصر؟ لا يمكن التراجع عن الحذف.', 'Delete this item? This cannot be undone.')}
    </Confirm>
  );
}
export function SelectCourse({
  id,
  set,
  all = false,
}: {
  id: string;
  set: (s: string) => void;
  all?: boolean;
}) {
  const { data, t, v } = useApp();
  return (
    <select
      className="control"
      value={id}
      onChange={(e) => set(e.target.value)}
      aria-label={t('الكورس', 'Course')}
    >
      {all && <option value="">{t('كل الكورسات', 'All courses')}</option>}
      {data.courses.map((c) => (
        <option key={c.id} value={c.id}>
          {v(c.title)}
        </option>
      ))}
    </select>
  );
}
export function SelectGrade({ id, set, all = false }: { id: number; set: (s: number) => void; all?: boolean }) {
  const { grade, t } = useApp();
  return (
    <select
      className="control"
      value={id}
      onChange={(e) => set(+e.target.value)}
      aria-label={t('الصف', 'School year')}
    >
      {all && <option value={0}>{grade(0)}</option>}
      {grades.map((n) => (
        <option key={n} value={n}>
          {grade(n)}
        </option>
      ))}
    </select>
  );
}
export function Tabs({
  items,
  selected,
  onSelect,
}: {
  items: string[];
  selected: number;
  onSelect: (n: number) => void;
}) {
  return (
    <div className="tabs">
      <>
        {items.map((s, i) => (
          <button
            type="button"
            key={s}
            className={'tab' + (selected === i ? ' active' : '')}
            onClick={() => onSelect(i)}
            aria-pressed={selected === i}
          >
            {s}
          </button>
        ))}
      </>
    </div>
  );
}
export function Field({
  label,
  name,
  required = true,
  placeholder,
  defaultValue,
  type = 'text',
  max = 140,
  min = 0,
}: {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string | number;
  type?: string;
  max?: number;
  min?: number;
}) {
  return (
    <label className="field">
      {label}
      <input
        name={name}
        className="control"
        type={type}
        required={required}
        maxLength={type === 'text' ? max : undefined}
        min={type === 'number' ? min : undefined}
        max={type === 'number' ? max : undefined}
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    </label>
  );
}
