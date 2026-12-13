'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent, useState } from 'react';
import {
  BadgeCheck,
  BookOpenCheck,
  Check,
  CircleCheck,
  Clock,
  CreditCard,
  FileText,
  Info,
  Landmark,
  Printer,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  TicketCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Brand, Crumbs, Forbidden } from './shared';
import { Coupon } from './coupon';
import { statuses, OrderState, orderNo } from './order-ui';
import { Button } from './ui/button';
import { Modal } from './ui/dialog';
import { FileUploader } from './uploader';
import { courseImage, gatewayNames, pickCourse } from '@/lib/model';
import { cn } from '@/lib/utils';

const icons: Record<string, typeof Landmark> = {
  paymob: CreditCard,
  fawry: Receipt,
  stripe: Landmark,
  cash: Smartphone,
  instapay: Smartphone,
  code: TicketCheck,
  wallet: Wallet,
};
export function Checkout({ id }: { id: string }) {
  const { t, me, data, act, v, money, num, grade } = useApp();
  const params = useSearchParams();
  const router = useRouter();
  const [method, setMethod] = useState(data.site.gateways[0]);
  const [code, setCode] = useState('');
  const [pct, setPct] = useState(0);
  const [receipt, setReceipt] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const pack = data.packs.find((p) => p.id === params.get('pack') && p.courses.includes(id));
  const coupon = params.get('code') || '';
  const [checking, setChecking] = useState(!!coupon);
  const validate = useEffectEvent((value: string) => act('coupon', { code: value }));
  useEffect(() => {
    if (!coupon) return;
    let live = true;
    void validate(coupon).then((r) => {
      if (!live) return;
      setChecking(false);
      if (r?.discount) {
        setCode(coupon);
        setPct(r.discount);
        if (r.discount === 100) setMethod('code');
      }
    });
    return () => {
      live = false;
    };
  }, [coupon]);
  const course = pickCourse(data, id);
  if (!course) return <Forbidden />;
  const items = pack?.courses || [id];
  const amount = pack?.price ?? course.price;
  const total = Math.round((amount * (100 - pct)) / 100);
  const manual = ['cash', 'instapay'].includes(method) && total > 0;
  const title = v(pack?.name || course.title);
  const signed = data.role === 'student';
  const pay = async () => {
    if (busy) return;
    if (code && !pct) {
      toast.info(t('اضغط تطبيق للتحقق من الكود أو امسحه للاستمرار', 'Apply or clear your code to continue'));
      return;
    }
    if (!signed) {
      const back = new URLSearchParams();
      if (pack) back.set('pack', pack.id);
      if (code) back.set('code', code);
      router.push(
        '/login?next=' + encodeURIComponent(`/checkout/${id}${back.size ? '?' + back.toString() : ''}`),
      );
      return;
    }
    if (method === 'code' && pct !== 100 && amount > 0) {
      toast.error(t('اكتب كود الاشتراك واضغط تطبيق أولًا', 'Apply your center access code first'));
      return;
    }
    if (method === 'wallet' && (me?.wallet || 0) < total) {
      toast.error(t('رصيد محفظتك غير كافٍ. اشحن كودًا من لوحة الطالب.', 'Insufficient wallet balance. Top up in your dashboard.'));
      return;
    }
    if (manual && !receipt) {
      toast.error(t('أرفق إيصال دفع تجريبي أولًا', 'Attach a sample receipt first'));
      return;
    }
    if (total && !manual && !confirm) {
      setConfirm(true);
      return;
    }
    setBusy(true);
    const r = await act('buy', { id, pack: pack?.id, method, receipt, code });
    setBusy(false);
    setConfirm(false);
    if (r?.id) router.replace('/success/' + r.id);
  };
  return (
    <main className="page">
      <div className="wrap max-w-[1100px]">
        <Crumbs
          items={[[t('الكورسات', 'Courses'), '/courses'], [title, '/courses/' + id], [t('الدفع', 'Checkout')]]}
        />
        <h1 className="t1 mb-5">{t('إتمام الاشتراك', 'Checkout')}</h1>
        <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr] items-start">
          <section className="stack card padded">
            <h2 className="t3">
              {amount ? t('اختر طريقة الدفع', 'Choose payment method') : t('كورس مجاني', 'Free course')}
            </h2>
            <p className="row yellow rounded-xl p-3 text-sm">
              <Info size={19} />
              {t(
                'وضع تجريبي. لا تحوّل أموالًا ولا ترفع مستندات حقيقية.',
                'Demo mode. Do not transfer money or submit real documents.',
              )}
            </p>
            {amount > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {[...(signed ? ['wallet'] : []), ...data.site.gateways].map((g) => {
                  const Icon = icons[g] || CreditCard;
                  return (
                    <label
                      key={g}
                      className={cn(
                        'row justify-start border py-4 px-3 cursor-pointer text-sm rounded-xl font-bold',
                        method === g && 'bg-wash border-primary text-primary',
                      )}
                    >
                      <input
                        type="radio"
                        name="method"
                        checked={method === g}
                        onChange={() => {
                          setMethod(g);
                          setReceipt('');
                        }}
                      />
                      <Icon size={19} />
                      <span className="truncate">
                        {v(gatewayNames[g])}
                        {g === 'wallet' && me && (
                          <small className="block text-xs font-normal text-muted">{money(me.wallet)}</small>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="row">
                <BookOpenCheck size={21} />
                {t('اضغط لتفعيل الكورس وإضافته إلى حسابك.', 'Activate this course to add it to your library.')}
              </p>
            )}
            {manual && signed && (
              <>
                <div className="p-3.5 rounded-xl bg-wash border text-sm between flex-wrap gap-2">
                  <span>
                    {method === 'cash'
                      ? t('رقم التحويل (فودافون كاش):', 'Vodafone Cash number:')
                      : t('عنوان التحويل (إنستا باي):', 'InstaPay handle:')}
                  </span>
                  <b dir="ltr" className="text-primary">
                    {method === 'cash' ? data.site.vodafoneNumber : data.site.instapayHandle}
                  </b>
                </div>
                <p className="sub">
                  {t(
                    'أرفق نموذج إيصال لهذا المبلغ. سيفتح الكورس بعد مراجعة المدرس للطلب.',
                    'Submit a sample receipt for this amount. The teacher will review it before granting access.',
                  )}
                </p>
                <FileUploader key={method} kind="receipt" value={receipt} onChange={setReceipt} />
              </>
            )}
            {method === 'code' && !!amount && (
              <p className="sub">
                {t(
                  'ضع كود السنتر في خانة الكوبون بملخّص الطلب واضغط تطبيق. استخدم CENTER2026 للتجربة مرة واحدة.',
                  'Apply your access code in the summary. Try CENTER2026 once.',
                )}
              </p>
            )}
            {method === 'fawry' && !!amount && (
              <p className="sub">
                {t(
                  'في الخطوة التالية سيظهر رقم مرجعي تجريبي لفوري.',
                  'You’ll see a demo Fawry reference in the next step.',
                )}
              </p>
            )}
            <div className="row text-sm text-muted">
              <ShieldCheck className="text-success" size={19} />
              {t('لا تُجمع أي بيانات بطاقات على المنصة.', 'No card details are collected here.')}
            </div>
          </section>
          <section className="card padded stack">
            <h2 className="t3">{t('ملخّص الطلب', 'Order summary')}</h2>
            <div className="row gap-3">
              <Image
                className="rounded-xl h-20 w-28 object-cover"
                src={courseImage(course)}
                alt=""
                width={144}
                height={81}
              />
              <div>
                <b>{title}</b>
                <p className="sub">
                  {pack ? `${num(items.length)} ${t('كورسات', 'courses')}` : grade(course.grade)}
                </p>
              </div>
            </div>
            {pack &&
              items.map((item) => {
                const c = pickCourse(data, item);
                return (
                  c && (
                    <p key={item} className="row sub">
                      <Check className="text-success" size={17} />
                      {v(c.title)}
                    </p>
                  )
                );
              })}
            {amount > 0 && (
              <>
                <Coupon
                  onBusy={setChecking}
                  initial={coupon}
                  onApply={(s, n) => {
                    setPct(n);
                    setCode(s);
                    if (n === 100) setMethod('code');
                  }}
                />
                <small className="text-muted">
                  {t('جرّب كود الخصم YASSIN20', 'Try discount code YASSIN20')}
                </small>
              </>
            )}
            <div className="between text-body text-sm border-t pt-4">
              <span>{t('السعر', 'Price')}</span>
              <b>{money(amount)}</b>
            </div>
            {pct > 0 && (
              <div className="between text-success text-sm">
                <span>
                  {t('الخصم', 'Discount')} «{code}»
                </span>
                <b>
                  {money(amount - total)} ({num(pct)}%)
                </b>
              </div>
            )}
            <div className="between font-bold">
              <span>{t('الإجمالي', 'Total')}</span>
              <span className="text-primary text-xl">{money(total)}</span>
            </div>
            {signed && items.every((key) => me?.courses.includes(key)) ? (
              <Button asChild>
                <Link href="/student/courses">
                  {t('مشترك بالفعل · كورساتي', 'Already enrolled · My courses')}
                </Link>
              </Button>
            ) : (
              <Button disabled={busy || checking} variant="accent" size="lg" onClick={pay}>
                {!signed
                  ? t('سجّل الدخول للاشتراك', 'Sign in to enroll')
                  : manual
                    ? t('إرسال للمراجعة', 'Submit receipt')
                    : total
                      ? t('متابعة الدفع', 'Continue to pay')
                      : t('تفعيل الاشتراك', 'Activate course')}
              </Button>
            )}
          </section>
        </div>
        <Modal open={confirm} onClose={() => setConfirm(false)} title={v(gatewayNames[method])}>
          <div className="stack">
            <span className="ico">
              <BadgeCheck />
            </span>
            <b>{t('تأكيد عملية الدفع التجريبية', 'Confirm simulated payment')}</b>
            <p className="sub">
              {title} · {money(total)}
            </p>
            {method === 'fawry' && (
              <p className="badge yellow">{t('الرقم المرجعي التجريبي', 'Demo reference')}: 8942619</p>
            )}
            <p className="sub">{t('لن يُخصم أي مبلغ حقيقي.', 'No real payment will be made.')}</p>
            <Button onClick={pay} disabled={busy}>
              {method === 'fawry'
                ? t('محاكاة السداد', 'Simulate payment')
                : t('تأكيد الدفع', 'Confirm payment')}
            </Button>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              {t('إلغاء', 'Cancel')}
            </Button>
          </div>
        </Modal>
      </div>
    </main>
  );
}
export function Success({ id }: { id: string }) {
  const { t, v, data, refresh } = useApp();
  const order = data.orders.find((o) => o.id === id);
  if (!order) return <Forbidden />;
  const ok = order.status === 'paid',
    pending = order.status === 'pending';
  const Icon = ok ? CircleCheck : pending ? Clock : XCircle;
  return (
    <main className="page grid place-items-center">
      <section className="wrap max-w-[570px] card padded text-center items-center stack">
        <div className={cn('ico w-20 h-20 rounded-full', ok ? 'green' : pending ? 'yellow' : 'red')}>
          <Icon size={44} />
        </div>
        <h1 className="t1 text-3xl">
          {ok
            ? t('تم تفعيل اشتراكك!', 'Your enrollment is active!')
            : pending
              ? t('الإيصال قيد المراجعة', 'Receipt under review')
              : v(statuses[order.status])}
        </h1>
        <p className="text-muted">
          {ok
            ? t('الكورس جاهز في حسابك. ابدأ أول درس الآن.', 'Your course is ready. Start your first lesson.')
            : pending
              ? t(
                  'استلمنا الإيصال. تابع حالة الطلب من صفحة المدفوعات حتى يراجعه المدرس.',
                  'Your teacher will verify your receipt. You can track it in Payments.',
                )
              : t('راجع صفحة المدفوعات للتفاصيل.', 'Check Payments for details.')}
        </p>
        <strong dir="ltr" className="badge">
          #{orderNo(order)}
        </strong>
        {ok ? (
          <Button asChild className="w-full">
            <Link href={'/learn/' + order.course}>{t('ابدأ التعلّم', 'Start learning')}</Link>
          </Button>
        ) : (
          pending && (
            <Button
              className="w-full"
              onClick={async () => {
                await refresh();
                toast.success(t('تم تحديث الحالة', 'Status refreshed'));
              }}
            >
              <RotateCcw />
              {t('تحديث الحالة', 'Refresh status')}
            </Button>
          )
        )}
        <Button asChild variant="outline" className="w-full">
          <Link href={'/invoice/' + id}>
            <FileText />
            {t('عرض الفاتورة', 'View invoice')}
          </Link>
        </Button>
        <Link href="/student/payments" className="link">
          {t('مدفوعاتي', 'My payments')}
        </Link>
      </section>
    </main>
  );
}
export function Invoice({ id }: { id: string }) {
  const { t, v, data, date, money, num } = useApp();
  const order = data.orders.find((o) => o.id === id);
  if (!order) return <Forbidden />;
  const person = data.students.find((s) => s.id === order.student);
  return (
    <main className="page">
      <article className="wrap card padded stack gap-7 max-w-[760px]">
        <div className="between flex-wrap">
          <Brand />
          <OrderState status={order.status} />
        </div>
        <h1 className="t2">
          {t('فاتورة تجريبية', 'Demo invoice')}{' '}
          <span className="text-primary" dir="ltr">
            #{orderNo(order)}
          </span>
        </h1>
        <div className="two-cols">
          <div>
            <p className="sub">{t('صادرة إلى', 'Billed to')}</p>
            <b>{person?.name}</b>
            <p>{person?.login}</p>
          </div>
          <div>
            <p className="sub">{t('التاريخ', 'Date')}</p>
            <b>{date(order.date, true)}</b>
            <p>{v(gatewayNames[order.method])}</p>
          </div>
        </div>
        <div className="stack border-y py-5">
          {order.items.map((cid) => {
            const c = pickCourse(data, cid);
            return c && <b key={cid}>{v(c.title)}</b>;
          })}
          <div className="between">
            <span>{t('الخصم', 'Discount')}</span>
            <b>{num(order.discount)}%</b>
          </div>
        </div>
        <div className="between t3">
          <span>{t('الإجمالي', 'Total')}</span>
          <span className="text-primary">{money(order.price)}</span>
        </div>
        <div className="row flex-wrap no-print">
          <Button onClick={() => window.print()}>
            <Printer />
            {t('طباعة أو حفظ PDF', 'Print or save PDF')}
          </Button>
          <Button asChild variant="outline">
            <Link href={data.role === 'teacher' ? '/teacher/payments' : '/student/payments'}>
              {t('المدفوعات', 'Payments')}
            </Link>
          </Button>
        </div>
      </article>
    </main>
  );
}
