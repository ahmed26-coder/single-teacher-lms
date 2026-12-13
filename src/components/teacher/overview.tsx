'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  Activity as ActivityIcon,
  Award,
  BookOpen,
  CalendarClock,
  ChevronLeft,
  CircleDollarSign,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  Headphones,
  Megaphone,
  MessageSquareText,
  Plus,
  ReceiptText,
  Sparkles,
  Ticket,
  TrendingUp,
  UserPlus,
  UsersRound,
  Video,
} from 'lucide-react';
import { useApp } from '../platform';
import { BoardHeading, DataTable, DonutChart, Stat } from '../dashboard';
import { Button } from '../ui/button';
import { Avatar, Progress } from '../shared';
import { cn } from '@/lib/utils';
import { dateKey, gatewayNames, grades, pickCourse, progress, studentName } from '@/lib/model';
import { getSpecialty, resolveSubtitle } from '@/lib/specialties';

function calcDelta(current: number, previous: number) {
  if (previous === 0) return current > 0 ? { value: '+100%', positive: true } : null;
  const pct = Math.round(((current - previous) * 100) / previous);
  return { value: `${pct >= 0 ? '+' : ''}${pct}%`, positive: pct >= 0 };
}

export function Overview() {
  const { data, t, num, money, v, lang, grade, date } = useApp();
  const [period, setPeriod] = useState(14);
  const [end, setEnd] = useState(() => dateKey());
  const [now] = useState(() => Date.now());
  const spec = getSpecialty(data.site.specialty);

  const dateValue = new Date(end + 'T12:00:00Z').getTime();
  const days = Array.from({ length: period }, (_, i) =>
    dateKey(new Date(dateValue - 86400000 * (period - i - 1))),
  );
  const prevDays = Array.from({ length: period }, (_, i) =>
    dateKey(new Date(dateValue - 86400000 * (period * 2 - i - 1))),
  );

  const paid = data.orders.filter((o) => o.status === 'paid' && days.includes(o.date.slice(0, 10)));
  const prevPaid = data.orders.filter((o) => o.status === 'paid' && prevDays.includes(o.date.slice(0, 10)));
  const sales = paid.reduce((s, o) => s + o.price, 0);
  const prevSales = prevPaid.reduce((s, o) => s + o.price, 0);

  const active = data.students.filter((s) => s.active && s.days.some((d) => days.includes(d)));
  const prevActive = data.students.filter((s) => s.active && s.days.some((d) => prevDays.includes(d)));

  const tests = data.students
    .flatMap((s) => Object.values(s.results))
    .filter((r) => days.includes(r.date.slice(0, 10)));
  const allResults = data.students.flatMap((s) => Object.values(s.results));
  const avgQuiz = allResults.length
    ? Math.round(allResults.reduce((a, b) => a + b.score, 0) / allResults.length)
    : 0;

  const tasks = [
    {
      label: t('إيصالات بانتظار المراجعة', 'Receipts to review'),
      icon: ReceiptText,
      tone: 'yellow',
      count: data.orders.filter((o) => o.status === 'pending').length,
      url: 'payments',
    },
    {
      label: t('واجبات للتصحيح', 'Homework to grade'),
      icon: FileCheck2,
      tone: 'blue',
      count: data.submissions.filter((s) => s.mark === undefined).length,
      url: 'assignments',
    },
    {
      label: t('أسئلة تحتاج ردًا', 'Unanswered questions'),
      icon: MessageSquareText,
      tone: 'green',
      count: data.posts.filter((p) => p.kind === 'question' && !p.reply && !p.hidden).length,
      url: 'discussions',
    },
    {
      label: t('تذاكر دعم مفتوحة', 'Open support tickets'),
      icon: Headphones,
      tone: 'red',
      count: data.tickets.filter((tk) => tk.status === 'open').length,
      url: 'support',
    },
  ];

  const trend = days.map((d) => ({
    date: d,
    sales: paid.filter((o) => o.date.slice(0, 10) === d).reduce((sum, o) => sum + o.price, 0),
    students: active.filter((s) => s.days.includes(d)).length,
    quizzes: tests.filter((r) => r.date.slice(0, 10) === d).length,
  }));

  const topCourses = data.courses
    .map((c) => {
      const enrolled = data.students.filter((s) => s.courses.includes(c.id));
      const rev = data.orders
        .filter((o) => o.status === 'paid' && o.items.includes(c.id))
        .reduce((s, o) => s + Math.round(o.price / Math.max(1, o.items.length)), 0);
      const avgProg = enrolled.length
        ? Math.round(enrolled.reduce((s, u) => s + progress(c, u), 0) / enrolled.length)
        : 0;
      return { course: c, enrolled: enrolled.length, rev, avgProg };
    })
    .sort((a, b) => b.rev - a.rev || b.enrolled - a.enrolled)
    .slice(0, 6);

  const gradeColors = ['#6342ea', '#176ec4', '#f59e0b'];
  const gradeData = grades.map((g, i) => ({
    label: grade(g),
    value: data.students.filter((s) => s.grade === g).length,
    color: gradeColors[i],
  }));

  const methodCounts: Record<string, number> = {};
  for (const o of data.orders.filter((x) => x.status === 'paid')) {
    methodCounts[o.method] = (methodCounts[o.method] || 0) + 1;
  }
  const methodColors = ['#017e65', '#1d4ed8', '#7e22ce', '#f59e0b', '#be123c', '#0e7490'];
  const methodData = Object.entries(methodCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k, val], i) => ({
      label: v(gatewayNames[k] || gatewayNames.free),
      value: val,
      color: methodColors[i % methodColors.length],
    }));

  const upcomingLive = data.events.filter((e) => new Date(e.date).getTime() > now).slice(0, 2);
  const totalOpen = tasks.reduce((n, tk) => n + tk.count, 0);

  const quickActions = [
    { href: '/teacher/builder', icon: Plus, label: t('كورس جديد', 'New course'), tone: '' },
    { href: '/teacher/students', icon: UserPlus, label: t('إدارة الطلاب', 'Students'), tone: 'blue' },
    { href: '/teacher/live', icon: Video, label: t('جدولة حصة', 'Live class'), tone: 'green' },
    { href: '/teacher/offers', icon: Ticket, label: t('توليد أكواد', 'Codes'), tone: 'yellow' },
    { href: '/teacher/content', icon: Megaphone, label: t('إرسال إعلان', 'Announce'), tone: 'red' },
    { href: '/teacher/hero', icon: Sparkles, label: t('تخصيص Hero', 'Hero Studio'), tone: '' },
  ];

  return (
    <>
      {/* Welcome Banner */}
      <section className="welcome flex-wrap gap-4">
        <div className="stack gap-1.5 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold w-fit">
            <Sparkles size={13} />
            {v(resolveSubtitle(data.site))}
          </span>
          <h2 className="text-2xl md:text-[27px]">
            {t('أهلًا،', 'Welcome,')} {v(data.site.name)}
          </h2>
          <p className="text-white/90 text-sm">
            {totalOpen > 0
              ? t(
                  `لديك ${num(totalOpen)} مهام بانتظار المراجعة اليوم — و${num(data.students.length)} طالبًا مسجلًا في منصتك.`,
                  `You have ${num(totalOpen)} pending tasks today across ${num(data.students.length)} registered students.`,
                )
              : t(
                  'كل المهام مكتملة! منصتك تعمل بأفضل شكل اليوم.',
                  'All caught up! Your platform is running smoothly today.',
                )}
          </p>
        </div>
        <Image unoptimized src={spec.icon} alt="" width={140} height={140} className="hidden sm:block !w-28 md:!w-32 h-auto" />
      </section>

      {/* Quick Actions */}
      <div className="quick-grid">
        {quickActions.map((qa) => (
          <Link key={qa.href} href={qa.href} className="quick-tile">
            <span className={cn('ico w-10 h-10', qa.tone)}>
              <qa.icon size={19} />
            </span>
            <span className="truncate max-w-full">{qa.label}</span>
          </Link>
        ))}
      </div>

      {/* Period Filter */}
      <div className="between flex-wrap gap-2">
        <h2 className="t4 text-muted">{t('ملخص الأداء للفترة المختارة', 'Performance summary')}</h2>
        <div className="row flex-wrap gap-2">
          <select
            value={period}
            className="control w-fit min-h-11 py-2 text-sm"
            aria-label={t('المدة', 'Period')}
            onChange={(e) => setPeriod(+e.target.value)}
          >
            {[7, 14, 30, 90].map((n) => (
              <option key={n} value={n}>
                {t('آخر', 'Last')} {num(n)} {t('يوم', 'days')}
              </option>
            ))}
          </select>
          <label className="row text-sm text-muted">
            {t('حتى', 'until')}
            <input
              className="control min-h-11 w-fit py-2 text-sm"
              type="date"
              value={end}
              max={dateKey()}
              onChange={(e) => {
                if (e.target.value && e.target.value <= dateKey()) setEnd(e.target.value);
              }}
            />
          </label>
        </div>
      </div>

      {/* 6 KPIs */}
      <div className="board-metrics-3">
        <Stat
          icon={CircleDollarSign}
          tone="green"
          label={t('مبيعات الفترة', 'Period sales')}
          value={money(sales)}
          delta={calcDelta(sales, prevSales)}
          hint={`${num(paid.length)} ${t('عملية معتمدة', 'paid orders')}`}
          href="/teacher/payments"
        />
        <Stat
          icon={UsersRound}
          label={t('الطلاب النشطون', 'Active students')}
          value={num(active.length)}
          delta={calcDelta(active.length, prevActive.length)}
          hint={`${t('من أصل', 'of')} ${num(data.students.length)} ${t('طالب', 'total')}`}
          href="/teacher/students"
        />
        <Stat
          icon={BookOpen}
          tone="blue"
          label={t('الكورسات المنشورة', 'Published courses')}
          value={num(data.courses.filter((c) => c.published).length)}
          hint={`${num(data.courses.filter((c) => !c.published).length)} ${t('مسودة', 'drafts')}`}
          href="/teacher/courses"
        />
        <Stat
          icon={ClipboardCheck}
          tone="blue"
          label={t('اختبارات مكتملة', 'Quizzes completed')}
          value={num(tests.length)}
          hint={`${t('المتوسط العام', 'Overall avg')}: ${num(avgQuiz)}%`}
          href="/teacher/questions"
        />
        <Stat
          icon={Award}
          tone="yellow"
          label={t('الشهادات الصادرة', 'Certificates issued')}
          value={num(data.certificates.length)}
          href="/teacher/certificates"
        />
        <Stat
          icon={ClipboardList}
          tone={totalOpen ? 'red' : 'green'}
          label={t('مهام منتظرة', 'Open tasks')}
          value={num(totalOpen)}
          hint={t('إيصالات · واجبات · أسئلة · دعم', 'Receipts · HW · Q&A · Support')}
        />
      </div>

      {/* Main Chart + Pending Tasks */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Trend trend={trend} />
        <section className="card padded stack">
          <BoardHeading title={t('بانتظارك اليوم', 'Today’s tasks')} />
          {tasks.map((task) => (
            <Link
              className="between hover:text-primary pt-3.5 border-t transition"
              key={task.url}
              href={'/teacher/' + task.url}
            >
              <span className="row gap-3 font-bold text-sm">
                <span className={cn('ico w-10 h-10', task.tone)}>
                  <task.icon size={19} />
                </span>
                {task.label}
              </span>
              <span className="row gap-1.5">
                <span className={cn('badge', task.count ? task.tone : 'green')}>{num(task.count)}</span>
                <ChevronLeft size={16} className="mirror text-muted" />
              </span>
            </Link>
          ))}
          {upcomingLive.length > 0 && (
            <div className="bg-wash rounded-xl p-3.5 mt-auto stack gap-1.5">
              <span className="row text-xs font-bold text-primary">
                <CalendarClock size={15} />
                {t('أقرب حصة مباشرة', 'Next live session')}
              </span>
              <b className="text-sm truncate">{v(upcomingLive[0].title)}</b>
              <div className="between text-xs text-muted">
                <span>{date(upcomingLive[0].date, true)}</span>
                <a href={upcomingLive[0].url} target="_blank" rel="noreferrer" className="text-primary font-bold">
                  {t('فتح الرابط', 'Open')}
                </a>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Top Courses + Distributions */}
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <section className="card padded stack gap-4">
          <BoardHeading title={t('أعلى الكورسات أداءً', 'Top performing courses')} href="/teacher/reports" />
          {topCourses.map(({ course, enrolled, rev, avgProg }) => (
            <div key={course.id} className="stack gap-1.5 border-t pt-3">
              <div className="between gap-2 flex-wrap">
                <Link href={`/teacher/builder?edit=${course.id}`} className="font-bold text-sm hover:text-primary truncate">
                  {v(course.title)}
                </Link>
                <span className="row gap-3 text-xs">
                  <span className="text-muted">
                    {num(enrolled)} {t('طالب', 'students')}
                  </span>
                  <b className="text-success">{money(rev)}</b>
                </span>
              </div>
              <div className="row gap-3">
                <div className="flex-1">
                  <Progress value={avgProg} />
                </div>
                <span className="text-xs font-bold text-primary w-10 text-end">{num(avgProg)}%</span>
              </div>
            </div>
          ))}
        </section>

        <div className="stack gap-5">
          <section className="card padded stack gap-4">
            <h2 className="t3">{t('توزيع الطلاب حسب الصف', 'Students by year')}</h2>
            <DonutChart
              items={gradeData}
              center={
                <>
                  <b className="text-lg block">{num(data.students.length)}</b>
                  <small className="text-[11px] text-muted">{t('طالب', 'total')}</small>
                </>
              }
            />
          </section>
          {methodData.length > 0 && (
            <section className="card padded stack gap-4">
              <h2 className="t3">{t('طرق الدفع المستخدمة', 'Payment methods')}</h2>
              <DonutChart items={methodData} />
            </section>
          )}
        </div>
      </div>

      {/* Recent Enrollments + Activity Feed */}
      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="card padded stack">
          <BoardHeading title={t('أحدث الاشتراكات', 'Recent enrollments')} href="/teacher/payments" />
          {paid.length ? (
            <DataTable
              head={[t('الطالب', 'Student'), t('الكورس', 'Course'), t('التاريخ', 'Date'), t('المبلغ', 'Amount')]}
            >
              {paid
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 6)
                .map((o, i) => {
                  const student = data.students.find((s) => s.id === o.student);
                  const c = pickCourse(data, o.course);
                  return (
                    <tr key={o.id}>
                      <td>
                        <span className="row gap-2">
                          <Avatar id={student?.avatar ?? i} size={32} />
                          <span className="truncate max-w-36">{student && studentName(student, lang)}</span>
                        </span>
                      </td>
                      <td className="max-w-44 truncate">{c && v(c.title)}</td>
                      <td>{date(o.date)}</td>
                      <td>
                        <b className="text-success">{money(o.price)}</b>
                      </td>
                    </tr>
                  );
                })}
            </DataTable>
          ) : (
            <p className="sub">{t('لا توجد عمليات في الفترة المحددة', 'No orders for the selected period')}</p>
          )}
        </section>

        <section className="card padded stack gap-3">
          <h2 className="t3 row gap-2">
            <ActivityIcon className="text-primary" size={20} />
            {t('سجل النشاط الأخير', 'Recent activity')}
          </h2>
          {data.activity.length ? (
            <div className="stack gap-2.5 max-h-80 overflow-y-auto">
              {data.activity.slice(0, 10).map((a) => (
                <div key={a.id} className="row items-start gap-3 border-t pt-2.5">
                  <span className="size-2 rounded-full bg-primary mt-2 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm text-body leading-6">{v(a.text)}</p>
                    <small className="text-xs text-muted">{date(a.date, true)}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="sub">{t('سيظهر النشاط هنا تلقائيًا.', 'Activity will appear here.')}</p>
          )}
          <Button asChild variant="soft" size="sm" className="mt-auto">
            <Link href="/teacher/reports">
              <TrendingUp size={16} />
              {t('عرض التقارير التفصيلية', 'Open full reports')}
            </Link>
          </Button>
        </section>
      </div>
    </>
  );
}

function Trend({ trend }: { trend: { date: string; sales: number; students: number; quizzes: number }[] }) {
  const { num, money, t, date } = useApp();
  const [series, setSeries] = useState<'sales' | 'students' | 'quizzes'>('sales');
  const [selected, setSelected] = useState(-1);
  const values = trend.map((d) => d[series]);
  const max = Math.max(1, ...values);
  const xpos = (idx: number) => 4 + (idx * 92) / Math.max(1, trend.length - 1);
  const ypos = (value: number) => 94 - (value / max) * 82;
  const d = values.map((n, i) => `${i === 0 ? 'M' : 'L'}${xpos(i)} ${ypos(n)}`).join(' ');
  const current =
    selected >= 0 && selected < values.length ? selected : values.indexOf(max) >= 0 ? values.indexOf(max) : 0;
  const fmt = series === 'sales' ? money : num;
  const step = trend.length >= 60 ? 15 : trend.length === 30 ? 6 : trend.length === 14 ? 3 : 1;
  return (
    <section className="card padded stack">
      <div className="between flex-wrap gap-2">
        <h2 className="t3">{t('منحنى الأداء', 'Performance trend')}</h2>
        <div className="tabs">
          <button
            type="button"
            className={cn('tab text-sm', series === 'sales' && 'active')}
            onClick={() => setSeries('sales')}
          >
            {t('المبيعات', 'Sales')}
          </button>
          <button
            type="button"
            className={cn('tab text-sm', series === 'students' && 'active')}
            onClick={() => setSeries('students')}
          >
            {t('الطلاب', 'Students')}
          </button>
          <button
            type="button"
            className={cn('tab text-sm', series === 'quizzes' && 'active')}
            onClick={() => setSeries('quizzes')}
          >
            {t('الاختبارات', 'Quizzes')}
          </button>
        </div>
      </div>
      <p className="text-sm text-muted">
        <b className="text-primary text-2xl me-2">{fmt(values[current])}</b> {date(trend[current].date)}
      </p>
      <div className="relative flex-1 min-h-48" dir="ltr">
        <svg preserveAspectRatio="none" className="absolute h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="trend" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity=".34" />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[12, 32, 52, 72, 94].map((y) => (
            <path
              key={y}
              d={`M0 ${y}H100`}
              stroke="var(--dim-line)"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="4 6"
            />
          ))}
          <path d={`${d} L96 100 L4 100 Z`} fill="url(#trend)" />
          <path
            d={d}
            fill="none"
            stroke="var(--brand)"
            vectorEffect="non-scaling-stroke"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {trend.map((pt, i) => (
          <button
            type="button"
            key={pt.date}
            className="absolute top-0 bottom-0 -translate-x-1/2"
            style={{ left: `${xpos(i)}%`, width: `${Math.min(8, 100 / trend.length)}%` }}
            aria-label={`${date(pt.date)}: ${fmt(values[i])}`}
            onFocus={() => setSelected(i)}
            onClick={() => setSelected(i)}
            onMouseEnter={() => setSelected(i)}
          >
            <span
              style={{ top: `${ypos(values[i])}%` }}
              className={cn(
                'absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-primary border-2 border-background rounded-full',
                current === i && 'w-4 h-4 ring-4 ring-primary/20',
              )}
            />
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted" dir="ltr">
        {trend
          .filter((_, i) => i % step === 0)
          .map((pt) => (
            <span key={pt.date}>
              {num(Number(pt.date.slice(-2)))}/{num(Number(pt.date.slice(5, 7)))}
            </span>
          ))}
      </div>
    </section>
  );
}
