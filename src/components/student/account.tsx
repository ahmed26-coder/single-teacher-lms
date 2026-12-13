'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  CheckCheck,
  FileText,
  Headphones,
  KeyRound,
  Megaphone,
  MessageCircle,
  Plus,
  ReceiptText,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  UserRound,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { RichText } from '@/components/editor';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Avatar, Empty, Progress } from '../shared';
import { BoardHeading, DataTable, ProgressRing, Stat } from '../dashboard';
import { ProfileFields } from '../auth';
import { OrderState, orderNo } from '../order-ui';
import {
  LEVELS,
  gatewayNames,
  grades,
  pickCourse,
  points,
  progress,
  studentLevel,
  studentName,
  type Course,
  type Student,
} from '@/lib/model';
import { cn } from '@/lib/utils';
import { Badges, StudentMetrics } from './home';

export function Achievements({ me }: { me: Student }) {
  const { t, v, num, data, lang, grade } = useApp();
  const [year, setYear] = useState(0);
  const xp = points(me);
  const lvl = studentLevel(xp);
  const board = data.students
    .filter((s) => s.active && (!year || s.grade === year))
    .sort((a, b) => points(b) - points(a));

  return (
    <div className="stack gap-6">
      <StudentMetrics me={me} />

      <section className="card padded stack gap-4">
        <div className="between flex-wrap gap-3">
          <div className="row gap-3">
            <span className="ico yellow w-14 h-14">
              <Sparkles size={26} />
            </span>
            <div>
              <span className="badge yellow mb-1">
                {t('المستوى', 'Level')} {num(lvl.level)} / {num(LEVELS.length)}
              </span>
              <h2 className="t3">{v(lvl.current.title)}</h2>
            </div>
          </div>
          <div className="text-end">
            <b className="text-2xl text-primary">{num(xp)}</b>
            <p className="sub">
              {lvl.next
                ? `${t('المستوى التالي عند', 'Next at')} ${num(lvl.next.min)} ${t('نقطة', 'XP')}`
                : t('أعلى مستوى!', 'Max level!')}
            </p>
          </div>
        </div>
        <Progress value={lvl.pct} />
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
          {LEVELS.map((l, i) => (
            <div
              key={l.min}
              className={cn(
                'p-2.5 rounded-xl border text-center text-xs',
                i + 1 <= lvl.level ? 'bg-tint border-primary/30 text-primary font-bold' : 'bg-panel text-muted',
              )}
            >
              <div>{num(i + 1)}. {v(l.title)}</div>
              <small dir="ltr">{l.min}+ XP</small>
            </div>
          ))}
        </div>
      </section>

      <div className="board-split">
        <Badges me={me} />
        <section className="card padded stack gap-4">
          <div className="between flex-wrap gap-2">
            <h2 className="t3 row gap-2">
              <Trophy className="text-award" size={21} />
              {t('لوحة الأوائل', 'Leaderboard')}
            </h2>
            <select
              className="control w-auto min-h-10 py-1.5 text-xs"
              value={year}
              onChange={(e) => setYear(+e.target.value)}
              aria-label={t('الصف', 'Year')}
            >
              <option value={0}>{grade(0)}</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  {grade(g)}
                </option>
              ))}
            </select>
          </div>
          <div className="stack gap-2">
            {board.slice(0, 10).map((s, i) => {
              const isMe = s.id === me.id;
              return (
                <div
                  key={s.id}
                  className={cn(
                    'between p-3 rounded-xl',
                    isMe ? 'bg-tint border border-primary/40' : 'bg-panel',
                  )}
                >
                  <div className="row gap-3 min-w-0">
                    <b className={cn('w-6 text-center', i < 3 ? 'text-ambertext text-base' : 'text-muted text-sm')}>
                      {num(i + 1)}
                    </b>
                    <Avatar id={s.avatar ?? i} size={38} />
                    <div className="min-w-0">
                      <b className="text-sm block truncate">
                        {studentName(s, lang)} {isMe && `(${t('أنت', 'You')})`}
                      </b>
                      <p className="text-xs text-muted">{grade(s.grade)}</p>
                    </div>
                  </div>
                  <span className="badge yellow shrink-0">
                    {num(points(s))} {t('نقطة', 'pts')}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export function Certificates({ courses, me }: { courses: Course[]; me: Student }) {
  const { t, v, data, date, num } = useApp();
  const inProgress = courses.filter((c) => !data.certificates.some((a) => a.course === c.id));
  return (
    <div className="stack gap-6">
      {data.certificates.length ? (
        <div className="grid md:grid-cols-2 gap-5">
          {data.certificates.map((c) => (
            <article key={c.id} className="card padded stack">
              <div className="bg-wash p-6 border-2 border-award text-center rounded-xl">
                <Award className="mx-auto text-primary" size={50} />
                <h3 className="t3 my-2">{t('شهادة إتمام وتقدير', 'Certificate of completion')}</h3>
                <p>{c.name}</p>
                <b className="text-primary">{v(c.title)}</b>
              </div>
              <p className="sub">{date(c.date)}</p>
              <Button asChild>
                <Link href={'/certificate/' + c.id}>
                  {t('عرض وتحميل الشهادة', 'View & download')}
                  <ArrowLeft className="mirror" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <Empty icon={Award} title={t('شهادتك الأولى في انتظارك', 'Earn your first certificate')}>
          <p className="sub">
            {t('أكمل دروس الكورس للحصول على شهادة باسمك.', 'Finish a course for a personalized certificate.')}
          </p>
        </Empty>
      )}

      {inProgress.length > 0 && (
        <section className="card padded stack gap-4">
          <h2 className="t3">{t('شهادات قيد الإنجاز', 'Certificates in progress')}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {inProgress.map((c) => {
              const pct = progress(c, me);
              return (
                <Link
                  key={c.id}
                  href={`/learn/${c.id}`}
                  className="row gap-3 p-3 rounded-xl bg-panel hover:bg-wash transition"
                >
                  <ProgressRing value={pct} size={58} stroke={5} />
                  <div className="min-w-0 flex-1">
                    <b className="text-sm block truncate">{v(c.title)}</b>
                    <p className="sub">
                      {t('تبقّى', 'Remaining')} {num(100 - pct)}%
                    </p>
                  </div>
                  <ArrowLeft className="mirror text-primary shrink-0" size={16} />
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export function WalletPayments({ me }: { me: Student }) {
  const { t, v, data, date, money, num, act } = useApp();
  const [code, setCode] = useState('');
  const [pickForCode, setPickForCode] = useState('');
  const [courseId, setCourseId] = useState('');
  const [busy, setBusy] = useState(false);

  const available = data.courses.filter((c) => c.published && !me.courses.includes(c.id));
  const totalPaid = data.orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.price, 0);
  const pendingCount = data.orders.filter((o) => o.status === 'pending').length;

  async function redeem(chosenCourse?: string) {
    const clean = (pickForCode || code).trim().toUpperCase();
    if (!clean || busy) return;
    setBusy(true);
    const res = await act('redeem', { code: clean, course: chosenCourse });
    setBusy(false);
    if (!res) return;
    if (res.info === 'PICK_COURSE') {
      setPickForCode(clean);
      setCourseId(available[0]?.id || '');
      return;
    }
    if (res.info === 'ENROLLED') {
      toast.success(t('تم تفعيل الكورس في حسابك!', 'Course activated on your account!'));
      setCode('');
      setPickForCode('');
      return;
    }
    toast.success(t(`تم شحن محفظتك بمبلغ ${res.info} ج.م!`, `Wallet topped up by ${res.info} EGP!`));
    setCode('');
    setPickForCode('');
  }

  return (
    <div className="stack gap-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <section className="welcome flex-col !items-start text-start gap-2 !p-6">
          <span className="row gap-2 text-sm text-white/85">
            <Wallet size={19} />
            {t('رصيد محفظتك الحالي', 'Current wallet balance')}
          </span>
          <b className="text-4xl font-extrabold">{money(me.wallet)}</b>
          <p className="text-xs text-white/80">
            {t(
              'يمكنك استخدام الرصيد للاشتراك الفوري في أي كورس من صفحة الدفع.',
              'Use your balance for instant enrollment on any course checkout.',
            )}
          </p>
        </section>

        <section className="card padded stack gap-3">
          <h2 className="t3 row gap-2">
            <Ticket className="text-primary" size={20} />
            {t('شحن كود سنتر أو محفظة', 'Redeem center or wallet code')}
          </h2>
          <p className="sub">
            {t(
              'أدخل كود شحن المحفظة (جرّب WALLET200) أو كود اشتراك السنتر (جرّب CENTER2026).',
              'Enter a wallet top-up code (try WALLET200) or center access code (try CENTER2026).',
            )}
          </p>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void redeem();
            }}
          >
            <input
              className="control flex-1 min-w-44 uppercase"
              dir="ltr"
              required
              maxLength={45}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="WALLET200 / CENTER2026"
            />
            <Button disabled={busy || !code.trim()}>
              <Check size={17} />
              {t('تفعيل الكود', 'Redeem')}
            </Button>
          </form>
        </section>
      </div>

      <div className="board-metrics-3">
        <Stat icon={ReceiptText} tone="green" label={t('إجمالي المدفوع', 'Total paid')} value={money(totalPaid)} />
        <Stat icon={FileText} label={t('عدد الطلبات', 'Orders')} value={num(data.orders.length)} />
        <Stat icon={Wallet} tone="yellow" label={t('قيد المراجعة', 'Pending review')} value={num(pendingCount)} />
      </div>

      <section className="card p-4 stack gap-3">
        <h2 className="t3 px-1">{t('سجل المدفوعات والفواتير', 'Payments & invoices')}</h2>
        {data.orders.length ? (
          <DataTable
            head={[
              t('الكورس', 'Course'),
              t('التاريخ', 'Date'),
              t('طريقة الدفع', 'Method'),
              t('المبلغ', 'Amount'),
              t('الحالة', 'Status'),
              t('الفاتورة', 'Invoice'),
            ]}
          >
            {data.orders.map((o) => {
              const c = pickCourse(data, o.course);
              return (
                <tr key={o.id}>
                  <td>
                    <Link className="hover:text-primary font-bold" href={`/success/${o.id}`}>
                      {c ? v(c.title) : o.course}
                      <small className="block text-muted font-normal">#{orderNo(o)}</small>
                    </Link>
                  </td>
                  <td>{date(o.date)}</td>
                  <td>{v(gatewayNames[o.method] || gatewayNames.free)}</td>
                  <td>{money(o.price)}</td>
                  <td>
                    <OrderState status={o.status} />
                  </td>
                  <td>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/invoice/${o.id}`}>
                        <FileText size={16} />
                        {t('عرض', 'View')}
                      </Link>
                    </Button>
                  </td>
                </tr>
              );
            })}
          </DataTable>
        ) : (
          <Empty icon={ReceiptText} title={t('لم تقم بأي مدفوعات بعد', 'No payments yet')} />
        )}
      </section>

      <Modal
        open={!!pickForCode}
        onClose={() => setPickForCode('')}
        title={t('اختر الكورس لتفعيله بالكود', 'Choose a course to activate')}
      >
        <div className="stack">
          <p className="sub">
            {t('الكود صالح لتفعيل كورس واحد مجانًا:', 'This code unlocks one course:')}{' '}
            <b dir="ltr">{pickForCode}</b>
          </p>
          {available.length ? (
            <>
              <select className="control" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {available.map((c) => (
                  <option key={c.id} value={c.id}>
                    {v(c.title)}
                  </option>
                ))}
              </select>
              <Button disabled={busy || !courseId} onClick={() => void redeem(courseId)}>
                {t('تفعيل الكورس الآن', 'Activate course')}
              </Button>
            </>
          ) : (
            <p className="sub">{t('أنت مشترك بالفعل في كل الكورسات المتاحة!', 'You own all available courses!')}</p>
          )}
        </div>
      </Modal>
    </div>
  );
}

export function Notifications({ me, compact = false }: { me: Student; compact?: boolean }) {
  const { data, t, v, act, date } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'announcement' | 'message'>('all');
  const all = data.posts.filter((p) => p.kind === 'announcement' || p.kind === 'message');
  const list = compact
    ? all.slice(0, 3)
    : all.filter((p) => {
        if (filter === 'unread') return !me.read.includes(p.id);
        if (filter === 'announcement' || filter === 'message') return p.kind === filter;
        return true;
      });
  return (
    <section className="card padded stack">
      <BoardHeading
        title={t('إعلانات ورسائل المدرس', 'Teacher updates')}
        href={compact ? '/student/notifications' : undefined}
      >
        {!compact && (
          <Button
            size="sm"
            variant="soft"
            onClick={async () => {
              if (await act('mark')) toast.success(t('تم تحديد الكل كمقروء', 'Marked all as read'));
            }}
          >
            <CheckCheck size={17} />
            {t('قراءة الكل', 'Mark all read')}
          </Button>
        )}
      </BoardHeading>
      {!compact && (
        <div className="tabs">
          {(
            [
              ['all', t('الكل', 'All')],
              ['unread', t('غير مقروء', 'Unread')],
              ['announcement', t('إعلانات', 'Announcements')],
              ['message', t('رسائل خاصة', 'Messages')],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" className={cn('tab text-sm', filter === k && 'active')} onClick={() => setFilter(k)}>
              {label}
            </button>
          ))}
        </div>
      )}
      {list.map((p) => {
        const unread = !me.read.includes(p.id);
        return (
          <article key={p.id} className={cn('border-t pt-4', unread && !compact && 'bg-wash/60 -mx-2 px-2 rounded-xl pb-2')}>
            <div className="row text-primary text-sm font-bold">
              {p.kind === 'announcement' ? <Megaphone size={17} /> : <MessageCircle size={17} />}
              <span className="truncate">{p.title ? v(p.title) : t('رسالة من المدرس', 'Teacher message')}</span>
              {unread && <span className="ms-auto rounded-full w-2 h-2 bg-award shrink-0" />}
            </div>
            <p className="my-2 text-sm leading-7 text-body break-words whitespace-pre-wrap">
              <RichText value={v(p.content)} />
            </p>
            <div className="between">
              <span className="text-xs text-muted">{date(p.date, true)}</span>
              {!compact && unread && (
                <button
                  type="button"
                  className="text-xs font-bold text-primary hover:underline"
                  onClick={() => void act('mark', { id: p.id })}
                >
                  {t('تحديد كمقروء', 'Mark read')}
                </button>
              )}
            </div>
          </article>
        );
      })}
      {!list.length && <p className="sub">{t('لا توجد إشعارات في هذا القسم', 'No updates here')}</p>}
    </section>
  );
}

export function Support() {
  const { t, data, date, act, v } = useApp();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(data.tickets[0]?.id || '');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const cats: Record<string, string> = {
    academic: t('استفسار دراسي', 'Academic'),
    payment: t('دفع واشتراك', 'Payment'),
    technical: t('مشكلة تقنية', 'Technical'),
    other: t('أخرى', 'Other'),
  };
  const current = data.tickets.find((x) => x.id === activeId) || data.tickets[0];

  return (
    <div className="stack gap-5">
      <div className="card p-4 between flex-wrap gap-3">
        <div className="row gap-3">
          <span className="ico">
            <Headphones />
          </span>
          <div>
            <b className="text-sm">{t('مركز الدعم والمساعدة', 'Help & support desk')}</b>
            <p className="sub">{t('تواصل مباشرة مع فريق المنصة أو عبر واتساب.', 'Message our team or reach us on WhatsApp.')}</p>
          </div>
        </div>
        <div className="row flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={`https://wa.me/${data.site.phone}`} target="_blank" rel="noreferrer">
              <MessageCircle size={16} />
              {t('واتساب', 'WhatsApp')}
            </a>
          </Button>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus size={16} />
            {t('تذكرة جديدة', 'New ticket')}
          </Button>
        </div>
      </div>

      {data.tickets.length ? (
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.4fr] items-start">
          <div className="stack gap-2">
            {data.tickets.map((tk) => (
              <button
                key={tk.id}
                type="button"
                onClick={() => setActiveId(tk.id)}
                className={cn(
                  'card p-4 text-start stack gap-1.5 transition',
                  current?.id === tk.id && 'border-primary border-2 bg-wash',
                )}
              >
                <div className="between gap-2">
                  <span className="badge text-xs">{cats[tk.category]}</span>
                  <span className={cn('badge text-xs', tk.status === 'resolved' ? 'green' : 'yellow')}>
                    {tk.status === 'resolved' ? t('تم الحل', 'Resolved') : t('مفتوحة', 'Open')}
                  </span>
                </div>
                <b className="text-sm truncate">{tk.subject}</b>
                <span className="text-xs text-muted">{date(tk.date, true)}</span>
              </button>
            ))}
          </div>
          {current && (
            <section className="card padded stack gap-4">
              <div className="between flex-wrap border-b pb-3">
                <div>
                  <h2 className="t4">{current.subject}</h2>
                  <p className="sub">{cats[current.category]}</p>
                </div>
                <span className={cn('badge', current.status === 'resolved' ? 'green' : 'yellow')}>
                  {current.status === 'resolved' ? t('تم الحل', 'Resolved') : t('مفتوحة', 'Open')}
                </span>
              </div>
              <div className="stack gap-3 max-h-96 overflow-y-auto">
                {current.messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      'p-3.5 rounded-2xl max-w-[88%] text-sm',
                      m.from === 'student' ? 'bg-tint self-start' : 'bg-panel self-end border',
                    )}
                  >
                    <b className="text-xs block mb-1 text-primary">
                      {m.from === 'student' ? t('أنت', 'You') : v(data.site.name)}
                    </b>
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <small className="text-[11px] text-muted block mt-1">{date(m.date, true)}</small>
                  </div>
                ))}
              </div>
              <form
                className="row gap-2 border-t pt-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!reply.trim() || busy) return;
                  setBusy(true);
                  if (await act('ticket', { op: 'reply', id: current.id, message: reply })) setReply('');
                  setBusy(false);
                }}
              >
                <input
                  className="control flex-1"
                  required
                  maxLength={1800}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder={t('اكتب ردك…', 'Write a reply…')}
                />
                <Button disabled={busy} size="icon" aria-label={t('إرسال', 'Send')}>
                  <Send size={18} />
                </Button>
              </form>
            </section>
          )}
        </div>
      ) : (
        <Empty icon={Headphones} title={t('لا توجد تذاكر دعم حاليًا', 'No support tickets yet')}>
          <Button onClick={() => setOpen(true)}>{t('فتح تذكرة جديدة', 'Open a ticket')}</Button>
        </Empty>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('فتح تذكرة دعم جديدة', 'Open support ticket')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const f = Object.fromEntries(new FormData(e.currentTarget));
            if (await act('ticket', { op: 'open', ...f })) {
              toast.success(t('تم إرسال التذكرة', 'Ticket submitted'));
              setOpen(false);
            }
            setBusy(false);
          }}
        >
          <label className="field">
            {t('نوع الاستفسار', 'Category')}
            <select name="category" className="control" defaultValue="academic">
              {Object.entries(cats).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('عنوان التذكرة', 'Subject')}
            <input name="subject" className="control" required minLength={3} maxLength={120} />
          </label>
          <label className="field">
            {t('تفاصيل المشكلة أو السؤال', 'Details')}
            <textarea name="message" className="control" rows={4} required minLength={3} maxLength={1800} />
          </label>
          <Button disabled={busy}>
            <Send size={17} />
            {t('إرسال التذكرة', 'Submit ticket')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}

export function Profile({ me }: { me: Student }) {
  const { t, act, grade, date, num, data } = useApp();
  const [avatar, setAvatar] = useState(me.avatar ?? 0);
  const [saving, setSaving] = useState(false);
  const [pwdBusy, setPwdBusy] = useState(false);
  const isDemo = me.id === 'demo' || me.id === 'google' || me.id.startsWith('student');

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr] items-start">
      <form
        className="card padded stack gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          if (await act('profile', { ...Object.fromEntries(new FormData(e.currentTarget)), avatar }))
            toast.success(t('تم تحديث بياناتك', 'Profile saved'));
          setSaving(false);
        }}
      >
        <h2 className="t3 row gap-2">
          <UserRound className="text-primary" size={20} />
          {t('البيانات الشخصية', 'Personal details')}
        </h2>
        <div className="stack gap-2">
          <b className="text-sm">{t('اختر صورتك الرمزية', 'Choose your avatar')}</b>
          <div className="row flex-wrap gap-2">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <button
                key={i}
                type="button"
                aria-label={`Avatar ${i + 1}`}
                aria-pressed={avatar === i}
                onClick={() => setAvatar(i)}
                className={cn(
                  'rounded-full p-0.5 transition',
                  avatar === i ? 'ring-3 ring-primary scale-105' : 'opacity-70 hover:opacity-100',
                )}
              >
                <Avatar id={i} size={46} />
              </button>
            ))}
          </div>
        </div>
        <ProfileFields me={me} />
        <Button disabled={saving} className="self-start">
          {t('حفظ التعديلات', 'Save changes')}
        </Button>
      </form>

      <div className="stack gap-6">
        {/* Student ID Card */}
        <section className="card padded stack gap-4">
          <h2 className="t3">{t('بطاقة الطالب', 'Student card')}</h2>
          <div className="rounded-2xl p-5 bg-wash border border-primary/20 stack gap-3">
            <div className="row gap-3">
              <Avatar id={me.avatar ?? 0} size={56} />
              <div className="min-w-0">
                <b className="block truncate">{me.name}</b>
                <p className="sub">{grade(me.grade)}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs border-t pt-3">
              <div>
                <span className="text-muted block">{t('رقم الطالب', 'Student number')}</span>
                <b dir="ltr">{me.studentNo || `#${me.id.slice(0, 8).toUpperCase()}`}</b>
              </div>
              <div>
                <span className="text-muted block">{t('تاريخ الانضمام', 'Joined')}</span>
                <b>{date(me.joined)}</b>
              </div>
              <div>
                <span className="text-muted block">{t('الحساب', 'Account')}</span>
                <b dir="ltr" className="truncate block">{me.login}</b>
              </div>
              <div>
                <span className="text-muted block">{t('الكورسات', 'Courses')}</span>
                <b>{num(me.courses.length)}</b>
              </div>
            </div>
          </div>
        </section>

        {/* Password & Security */}
        <section className="card padded stack gap-4">
          <h2 className="t3 row gap-2">
            <KeyRound className="text-primary" size={20} />
            {t('الأمان وكلمة المرور', 'Security & password')}
          </h2>
          <p className="row gap-2 text-xs text-muted bg-panel p-3 rounded-xl">
            <ShieldCheck size={17} className="text-success shrink-0" />
            {data.site.singleDevice
              ? t('حماية الجهاز الواحد مفعّلة لحسابك.', 'Single-device protection is active.')
              : t('يمكنك تسجيل الدخول من أكثر من جهاز.', 'Multi-device login is allowed.')}
          </p>
          {isDemo ? (
            <p className="sub">
              {t(
                'أنت تستخدم حسابًا تجريبيًا. تغيير كلمة المرور متاح عند إنشاء حسابك الخاص.',
                'You are using a demo account. Password change is available on registered accounts.',
              )}
            </p>
          ) : (
            <form
              className="stack gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const f = Object.fromEntries(new FormData(form));
                setPwdBusy(true);
                if (await act('password', f)) {
                  toast.success(t('تم تغيير كلمة المرور بنجاح', 'Password updated'));
                  form.reset();
                }
                setPwdBusy(false);
              }}
            >
              <label className="field">
                {t('كلمة المرور الحالية', 'Current password')}
                <input name="current" type="password" className="control" required minLength={8} maxLength={128} />
              </label>
              <label className="field">
                {t('كلمة المرور الجديدة', 'New password')}
                <input name="next" type="password" className="control" required minLength={8} maxLength={128} />
              </label>
              <Button disabled={pwdBusy} variant="soft" className="self-start">
                {t('تحديث كلمة المرور', 'Update password')}
              </Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
