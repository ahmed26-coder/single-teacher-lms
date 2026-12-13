'use client';
import { useState } from 'react';
import { Tag, Check, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { useApp } from './platform';

type Props = {
  onApply: (code: string, discount: number) => void;
  initial?: string;
  onBusy: (checking: boolean) => void;
};
export function Coupon({ onApply, initial = '', onBusy }: Props) {
  const { act, t, num } = useApp();
  const [value, setValue] = useState(initial);
  const [pct, setPct] = useState(0);
  const [busy, setBusy] = useState(false);
  async function apply() {
    if (busy || !value.trim()) return;
    setBusy(true);
    onBusy(true);
    const code = value.trim().toUpperCase();
    const res = await act('coupon', { code });
    if (res?.discount) {
      setPct(res.discount);
      onApply(code, res.discount);
      toast.success(t('تم تطبيق الكود', 'Code applied'));
    }
    setBusy(false);
    onBusy(false);
  }
  return (
    <div className="stack gap-2">
      <div className="row">
        <label className="control min-w-0 flex-1 row">
          <Tag size={17} />
          <input
            type="text"
            className="w-full outline-none text-sm uppercase placeholder:normal-case"
            aria-label={t('كوبون أو كود اشتراك', 'Coupon or access code')}
            placeholder={t('كوبون أو كود اشتراك', 'Coupon or access code')}
            maxLength={45}
            value={value}
            readOnly={busy}
            onChange={(e) => {
              setValue(e.target.value);
              setPct(0);
              onApply(e.target.value.trim().toUpperCase(), 0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void apply();
              }
            }}
          />
        </label>
        <Button type="button" size="sm" disabled={!value.trim() || busy} variant="soft" onClick={apply}>
          {busy ? <LoaderCircle className="animate-spin" /> : t('تطبيق', 'Apply')}
        </Button>
      </div>
      {!!pct && (
        <span className="row text-sm text-success">
          <Check size={17} />
          {t('خصم', 'Discount')} {num(pct)}%
        </span>
      )}
    </div>
  );
}
