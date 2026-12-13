'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  Banknote,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  PackagePlus,
  Plus,
  Printer,
  ReceiptText,
  RotateCcw,
  Search,
  Ticket,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Empty } from '../shared';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Stat } from '../dashboard';
import { SelectCourse, Confirm, Field, Remove, Tabs, useSave } from './tools';
import { OrderState, orderNo } from '../order-ui';
import { gatewayNames, pickCourse, studentName } from '@/lib/model';
import { cn, exportCsv, trimSearch } from '@/lib/utils';

export function Finance() {
  const { t, data, lang, date, v, money, num, authUrl } = useApp();
  const { save, busy } = useSave();
  const [tab, setTab] = useState(0);
  const [course, setCourse] = useState('');
  const [method, setMethod] = useState('');
  const [q, setQ] = useState('');
  const [previewId, setPreviewId] = useState('');

  const paid = data.orders.filter((o) => o.status === 'paid');
  const pending = data.orders.filter((o) => o.status === 'pending');
  const refunded = data.orders.filter((o) => o.status === 'refunded');
  const totalPaid = paid.reduce((a, b) => a + b.price, 0);
  const avgOrder = paid.length ? Math.round(totalPaid / paid.length) : 0;

  const list = data.orders
    .filter((o) => {
      const s = data.students.find((x) => x.id === o.student);
      return (
        (!course || o.items.includes(course)) &&
        (!method || o.method === method) &&
        (!tab || o.status === ['', 'pending', 'paid', 'refunded', 'declined'][tab]) &&
        trimSearch(`${o.id} ${s?.name || ''} ${s?.login || ''}`).includes(trimSearch(q))
      );
    })
    .sort(
      (a, b) => Number(b.status === 'pending') - Number(a.status === 'pending') || b.date.localeCompare(a.date),
    );

  const previewOrder = data.orders.find((o) => o.id === previewId);

  return (
    <div className="stack gap-5">
      <div className="board-metrics">
        <Stat icon={Banknote} tone="green" label={t('المدفوعات المعتمدة', 'Approved revenue')} value={money(totalPaid)} hint={`${num(paid.length)} ${t('طلب', 'orders')}`} />
        <Stat icon={Clock} tone="yellow" label={t('إيصالات معلقة', 'Pending receipts')} value={num(pending.length)} hint={money(pending.reduce((a, b) => a + b.price, 0))} />
        <Stat icon={RotateCcw} tone="red" label={t('المبالغ المستردة', 'Refunded')} value={money(refunded.reduce((a, b) => a + b.price, 0))} />
        <Stat icon={TrendingUp} tone="blue" label={t('متوسط قيمة الطلب', 'Avg order')} value={money(avgOrder)} />
      </div>

      <section className="card padded stack gap-4">
        <div className="between flex-wrap gap-3">
          <Tabs
            selected={tab}
            onSelect={setTab}
            items={[
              t('الكل', 'All'),
              t('معلقة', 'Pending'),
              t('مقبولة', 'Paid'),
              t('مستردة', 'Refunded'),
              t('مرفوضة', 'Declined'),
            ]}
          />
          <Button
            size="sm"
            variant="outline"
            disabled={!list.length}
            onClick={() =>
              exportCsv(
                [t('رقم الطلب', 'Order'), t('الطالب', 'Student'), t('الكورس', 'Course'), t('الطريقة', 'Method'), t('المبلغ', 'Amount'), t('الحالة', 'Status'), t('التاريخ', 'Date')],
                list.map((o) => {
                  const s = data.students.find((x) => x.id === o.student);
                  const c = pickCourse(data, o.course);
                  return [orderNo(o), s ? studentName(s, lang) : '', c ? v(c.title) : '', o.method, o.price, o.status, o.date.slice(0, 10)];
                }),
                'payments.csv',
              )
            }
          >
            <Download size={15} />
            {t('تصدير CSV', 'Export CSV')}
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="control row">
            <Search size={17} className="text-muted" />
            <input
              type="search"
              className="outline-none w-full"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('ابحث بالطالب أو رقم الطلب…', 'Search student or order #…')}
            />
          </label>
          <SelectCourse set={setCourse} id={course} all />
          <select
            className="control"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            aria-label={t('طريقة الدفع', 'Method')}
          >
            <option value="">{t('كل طرق الدفع', 'All methods')}</option>
            {Object.entries(gatewayNames).map(([k, label]) => (
              <option key={k} value={k}>
                {v(label)}
              </option>
            ))}
          </select>
        </div>
      </section>

      {!list.length && <Empty title={t('لا توجد مدفوعات مطابقة', 'No matching payments')} icon={ReceiptText} />}
      <div className="stack gap-3">
        {list.map((o) => {
          const s = data.students.find((x) => x.id === o.student);
          const c = pickCourse(data, o.course);
          const decide = (value: string) => save('decision', { id: o.id, value });
          return (
            <article key={o.id} className="card padded stack gap-3">
              <div className="between flex-wrap gap-2">
                <div className="row gap-3">
                  <span className="ico">
                    <ReceiptText />
                  </span>
                  <div>
                    <b>{s && studentName(s, lang)}</b>
                    <p className="sub">
                      #{orderNo(o)} · {date(o.date, true)}
                    </p>
                  </div>
                </div>
                <span className="row gap-2">
                  <b className="text-lg">{money(o.price)}</b>
                  <OrderState status={o.status} />
                </span>
              </div>
              <div className="between flex-wrap gap-3">
                <div>
                  <h3 className="text-base">
                    {c && v(c.title)}
                    {o.items.length > 1 && ' + ' + num(o.items.length - 1)}
                  </h3>
                  <p className="sub">
                    {v(gatewayNames[o.method] || gatewayNames.free)}
                    {o.discount > 0 && ` · ${t('الخصم', 'Discount')} ${num(o.discount)}%`}
                  </p>
                </div>
                <div className="row flex-wrap gap-1.5">
                  <Button asChild size="sm" variant="outline">
                    <Link href={'/invoice/' + o.id}>
                      <FileText size={15} />
                      {t('الفاتورة', 'Invoice')}
                    </Link>
                  </Button>
                  {o.receipt && (
                    <Button size="sm" variant="soft" onClick={() => setPreviewId(o.id)}>
                      <Eye size={15} />
                      {t('معاينة الإيصال', 'Preview receipt')}
                    </Button>
                  )}
                  {o.status === 'pending' && (
                    <>
                      <Confirm label={t('موافقة', 'Approve')} disabled={busy} onConfirm={() => decide('paid')}>
                        {t('سيتم تفعيل الاشتراك فورًا وإشعار الطالب.', 'Activate enrollment and notify the student?')}
                      </Confirm>
                      <Confirm label={t('رفض', 'Decline')} danger disabled={busy} onConfirm={() => decide('declined')}>
                        {t('سيُطلب من الطالب مراجعة بيانات التحويل.', 'The student will be asked to check their transfer.')}
                      </Confirm>
                    </>
                  )}
                  {o.status === 'paid' && !['free', 'manual'].includes(o.method) && (
                    <Confirm label={t('استرداد', 'Refund')} disabled={busy} danger onConfirm={() => decide('refunded')}>
                      {t(
                        'سيتم إلغاء هذا الاشتراك وتسجيل استرداد تجريبي للمبلغ (ويُعاد للمحفظة إن دُفع منها).',
                        'Revoke this enrollment and record a simulated refund (returned to wallet if paid via wallet).',
                      )}
                    </Confirm>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={!!previewOrder}
        onClose={() => setPreviewId('')}
        title={t('معاينة إيصال الدفع', 'Receipt preview')}
        className="max-w-[640px] !w-[94vw]"
      >
        {previewOrder?.receipt && (
          <div className="stack gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={authUrl('/api/upload?id=' + previewOrder.receipt)}
              alt={t('إيصال الدفع', 'Receipt')}
              className="w-full max-h-[60vh] object-contain rounded-xl border bg-panel"
            />
            <div className="between flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={authUrl('/api/upload?id=' + previewOrder.receipt)} target="_blank" rel="noreferrer">
                  {t('فتح في تبويب جديد', 'Open in new tab')}
                </a>
              </Button>
              {previewOrder.status === 'pending' && (
                <div className="row gap-2">
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={async () => {
                      if (await save('decision', { id: previewOrder.id, value: 'paid' })) setPreviewId('');
                    }}
                  >
                    {t('موافقة وتفعيل', 'Approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onClick={async () => {
                      if (await save('decision', { id: previewOrder.id, value: 'declined' })) setPreviewId('');
                    }}
                  >
                    {t('رفض', 'Decline')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function Offers() {
  const { t, v, data, num, money, date } = useApp();
  const { busy, save } = useSave();
  const [tab, setTab] = useState(0); // 0 discount, 1 access, 2 wallet, 3 packs
  const [usage, setUsage] = useState<'all' | 'free' | 'used'>('all');
  const [open, setOpen] = useState(false);

  const kindOf = (c: (typeof data.codes)[number]) => c.kind || (c.value === 100 ? 'access' : 'discount');
  const vouchers = data.codes
    .filter((c) => (tab === 0 ? kindOf(c) === 'discount' : tab === 1 ? kindOf(c) === 'access' : kindOf(c) === 'wallet'))
    .filter((c) => (usage === 'all' ? true : usage === 'used' ? !!c.used : !c.used));

  return (
    <div className="stack gap-5">
      <div className="board-metrics-3 no-print">
        <Stat icon={Ticket} label={t('إجمالي الأكواد', 'Total codes')} value={num(data.codes.length)} />
        <Stat icon={Ticket} tone="green" label={t('متاحة للاستخدام', 'Available')} value={num(data.codes.filter((x) => !x.used).length)} />
        <Stat icon={Wallet} tone="yellow" label={t('مستخدمة', 'Used')} value={num(data.codes.filter((x) => x.used).length)} />
      </div>

      <section className="card padded stack gap-4 no-print">
        <Tabs
          items={[
            t('كوبونات الخصم', 'Coupons'),
            t('أكواد السنتر', 'Access codes'),
            t('أكواد المحفظة', 'Wallet codes'),
            t('الباقات', 'Bundles'),
          ]}
          selected={tab}
          onSelect={setTab}
        />
        {tab === 0 && (
          <form
            className="flex gap-3 items-end flex-wrap"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              if (await save('discount', Object.fromEntries(new FormData(form)))) form.reset();
            }}
          >
            <Field label={t('كود الخصم', 'Coupon code')} placeholder="SAVE25" name="code" max={45} />
            <Field label={t('نسبة الخصم %', 'Discount %')} name="value" type="number" min={1} max={99} defaultValue={15} />
            <Field label={t('ملاحظة (اختياري)', 'Note (optional)')} name="note" required={false} max={60} />
            <Button disabled={busy}>
              <Plus size={17} />
              {t('إنشاء كوبون', 'Create coupon')}
            </Button>
          </form>
        )}
        {tab === 1 && (
          <>
            <p className="sub">
              {t(
                'أكواد تُباع في السنتر لتفعيل كورس واحد (عام أو مخصص لكورس محدد). تتم طباعة الأكواد غير المستخدمة فقط.',
                'Center codes unlock one course (any course or a specific one). Only unused codes print.',
              )}
            </p>
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = Object.fromEntries(new FormData(e.currentTarget));
                await save('generate', { ...f, kind: 'access' });
              }}
            >
              <Field type="number" defaultValue={5} min={1} max={50} name="quantity" label={t('العدد', 'Qty')} />
              <label className="field min-w-48">
                {t('تخصيص لكورس (اختياري)', 'Restrict to course')}
                <select name="course" className="control" defaultValue="">
                  <option value="">{t('أي كورس', 'Any course')}</option>
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {v(c.title)}
                    </option>
                  ))}
                </select>
              </label>
              <Field label={t('اسم الدفعة / السنتر', 'Batch note')} name="note" required={false} max={60} />
              <Button disabled={busy}>
                <Ticket size={17} />
                {t('توليد أكواد', 'Generate')}
              </Button>
            </form>
          </>
        )}
        {tab === 2 && (
          <>
            <p className="sub">
              {t(
                'أكواد شحن رصيد محفظة الطالب بالجنيه المصري؛ يفعّلها الطالب من صفحة «المحفظة» ويشتري بها أي كورس.',
                'Wallet top-up codes add EGP credit directly to the student’s wallet balance.',
              )}
            </p>
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = Object.fromEntries(new FormData(e.currentTarget));
                await save('generate', { ...f, kind: 'wallet' });
              }}
            >
              <Field type="number" defaultValue={5} min={1} max={50} name="quantity" label={t('العدد', 'Qty')} />
              <Field type="number" defaultValue={200} min={10} max={10000} name="amount" label={t('قيمة الكود (ج.م)', 'Value (EGP)')} />
              <Field label={t('ملاحظة (اختياري)', 'Note')} name="note" required={false} max={60} />
              <Button disabled={busy}>
                <Wallet size={17} />
                {t('توليد كروت شحن', 'Generate cards')}
              </Button>
            </form>
          </>
        )}
        {tab === 3 && (
          <Button className="self-start" onClick={() => setOpen(true)}>
            <PackagePlus size={18} />
            {t('باقة جديدة', 'New bundle')}
          </Button>
        )}

        {tab !== 3 && (
          <div className="between flex-wrap gap-2 border-t pt-3">
            <div className="tabs">
              {(
                [
                  ['all', t('الكل', 'All')],
                  ['free', t('متاح', 'Available')],
                  ['used', t('مستخدم', 'Used')],
                ] as const
              ).map(([k, label]) => (
                <button key={k} type="button" className={cn('tab text-xs', usage === k && 'active')} onClick={() => setUsage(k)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="row gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!vouchers.length}
                onClick={() =>
                  exportCsv(
                    [t('الكود', 'Code'), t('النوع', 'Kind'), t('القيمة', 'Value'), t('الحالة', 'Status'), t('المستخدم', 'Used by'), t('ملاحظة', 'Note')],
                    vouchers.map((c) => [c.id, kindOf(c), c.kind === 'wallet' ? c.amount || 0 : c.value, c.used ? 'used' : 'free', c.usedBy || '', c.note || '']),
                    'codes.csv',
                  )
                }
              >
                <Download size={15} />
                CSV
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => window.print()}
                disabled={!vouchers.some((x) => !x.used)}
              >
                <Printer size={15} />
                {t('طباعة', 'Print')}
              </Button>
            </div>
          </div>
        )}
      </section>

      {tab !== 3 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {!vouchers.length ? (
            <Empty title={t('لا توجد أكواد حاليًا', 'No codes yet')} />
          ) : (
            vouchers.map((code) => {
              const lockedCourse = code.course && pickCourse(data, code.course);
              return (
                <article
                  key={code.id}
                  className={'card p-4 stack gap-2.5 break-inside-avoid ' + (code.used ? 'no-print opacity-80' : '')}
                >
                  <div className="between flex-wrap gap-1">
                    <b className="text-xs">{v(data.site.name)}</b>
                    <span className={code.used ? 'badge red' : 'badge green'}>
                      {code.used
                        ? t('مستخدم', 'Used')
                        : code.kind === 'wallet'
                          ? money(code.amount || 0)
                          : code.value === 100
                            ? t('اشتراك كامل', 'Access code')
                            : num(code.value) + '%'}
                    </span>
                  </div>
                  <code
                    dir="ltr"
                    className="text-center break-all font-bold text-lg text-primary bg-wash rounded-xl border border-dashed p-3.5"
                  >
                    {code.id}
                  </code>
                  {(lockedCourse || code.note || code.usedBy) && (
                    <div className="text-xs text-muted stack gap-0.5">
                      {lockedCourse && <span>{v(lockedCourse.title)}</span>}
                      {code.note && <span>{code.note}</span>}
                      {code.usedBy && (
                        <span>
                          {t('استخدمه:', 'Used by:')} {code.usedBy} {code.usedAt && `· ${date(code.usedAt)}`}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="between no-print mt-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(code.id);
                          toast.success(t('تم النسخ', 'Copied'));
                        } catch {
                          toast.error(t('تعذّر النسخ', 'Could not copy'));
                        }
                      }}
                    >
                      <Copy size={15} />
                      {t('نسخ', 'Copy')}
                    </Button>
                    <Remove type="codes" id={code.id} />
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {data.packs.map((p) => (
            <article className={cn('card padded stack', p.featured && 'border-primary border-2')} key={p.id}>
              <div className="between gap-2">
                <h3 className="row gap-2">
                  {v(p.name)}
                  {p.featured && <span className="badge yellow text-xs">{t('مميزة', 'Featured')}</span>}
                </h3>
                <b className="text-primary">{money(p.price)}</b>
              </div>
              <p className="sub">{v(p.description)}</p>
              <div className="row flex-wrap">
                {p.courses.map((id) => {
                  const c = pickCourse(data, id);
                  return (
                    c && (
                      <span className="badge" key={id}>
                        {v(c.title)}
                      </span>
                    )
                  );
                })}
              </div>
              <div className="mt-auto">
                <Remove type="packs" id={p.id} />
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal title={t('باقة اشتراك جديدة', 'New enrollment bundle')} open={open} onClose={() => setOpen(false)} sheet>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const fields = new FormData(e.currentTarget);
            const courses = fields.getAll('items');
            if (!courses.length) {
              toast.error(t('اختر كورسًا واحدًا على الأقل', 'Pick at least one course'));
              return;
            }
            if (
              await save('pack', {
                ...Object.fromEntries(fields),
                courses,
                featured: fields.get('featured') === 'on',
              })
            )
              setOpen(false);
          }}
        >
          <Field label={t('الاسم', 'Name')} placeholder={t('حصة / شهر / ترم / سنة', 'Lesson / month / term / year')} name="name" max={60} />
          <Field label={t('الوصف', 'Description')} name="description" max={240} />
          <Field name="price" label={t('السعر بالجنيه', 'Price (EGP)')} type="number" max={100000} />
          <label className="check text-sm">
            <input type="checkbox" name="featured" />
            {t('تمييزها كـ «الأكثر طلبًا» في الرئيسية', 'Highlight as Popular on homepage')}
          </label>
          <b>{t('الكورسات المضمّنة', 'Included courses')}</b>
          <div className="max-h-60 overflow-y-auto">
            {data.courses
              .filter((c) => c.published)
              .map((c) => (
                <label className="check" key={c.id}>
                  <input type="checkbox" name="items" value={c.id} />
                  {v(c.title)}
                </label>
              ))}
          </div>
          <Button disabled={busy}>{t('حفظ وإضافة للرئيسية', 'Save and show on homepage')}</Button>
        </form>
      </Modal>
    </div>
  );
}
