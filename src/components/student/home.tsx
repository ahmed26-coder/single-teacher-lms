'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  Flame,
  GraduationCap,
  LockKeyhole,
  Medal,
  NotebookPen,
  Play,
  Sparkles,
  Target,
  Ticket,
  Trophy,
  Video,
  Wallet,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Progress } from '../shared';
import { ActivityHeatmap, BoardHeading, ProgressRing, Stat } from '../dashboard';
import {
  avgScore,
  courseImage,
  dateKey,
  lessons,
  nextLesson,
  points,
  progress,
  quizFor,
  streak,
  studentLevel,
  studentName,
  type Course,
  type Student,
} from '@/lib/model';
import { getSpecialty, resolveSubject } from '@/lib/specialties';
import { clock, cn } from '@/lib/utils';
import { Notifications } from './account';

export function StudentMetrics({ me }: { me: Student }) {
  const { t, num, money, data, v } = useApp();
  const xp = points(me);
  const lvl = studentLevel(xp);
  const ranked = data.students.filter((s) => s.active).sort((a, b) => points(b) - points(a));
  const rank = ranked.findIndex((s) => s.id === me.id) + 1;
  const avg = avgScore(me);
  return (
    <div className="board-metrics">
      <Stat
        label={t('نقاطي', 'My points')}
        value={num(xp)}
        hint={`${v(lvl.current.title)}${rank ? ` · #${num(rank)}` : ''}`}
        icon={Zap}
        tone="yellow"
        href="/student/achievements"
      />
      <Stat
        label={t('أيام متتالية', 'Day streak')}
        icon={Flame}
        value={`${num(streak(me))} ${t('يوم', 'd')}`}
        hint={`${num(me.days.length)} ${t('يوم حضور', 'total days')}`}
        tone="red"
        href="/student/schedule"
      />
      <Stat
        label={t('متوسط الاختبارات', 'Quiz average')}
        value={Object.keys(me.results).length ? `${num(avg)}%` : '—'}
        hint={`${num(me.done.length)} ${t('دروس مكتملة', 'lessons done')}`}
        icon={CheckCircle2}
        tone="green"
        href="/student/quizzes"
      />
      <Stat
        label={t('رصيد المحفظة', 'Wallet')}
        value={money(me.wallet)}
        hint={`${num(data.certificates.length)} ${t('شهادات', 'certificates')}`}
        icon={Wallet}
        tone="blue"
        href="/student/wallet"
      />
    </div>
  );
}

export function StudentHome({ courses, me }: { courses: Course[]; me: Student }) {
  const { t, v, lang, num, data, date, act } = useApp();
  const [now] = useState(() => Date.now());
  const spec = getSpecialty(data.site.specialty);
  const xp = points(me);
  const lvl = studentLevel(xp);
  const current =
    courses.find((c) => lessons(c).some((l) => l.id === me.last) && progress(c, me) < 100) ||
    courses.find((c) => progress(c, me) < 100) ||
    courses[0];
  const lesson = current && nextLesson(current, me);
  const savedPos = lesson ? me.positions[lesson.id] || 0 : 0;

  // Weekly activity count (days active in last 7 days)
  const weekDays = Array.from({ length: 7 }, (_, i) => dateKey(new Date(now - 86400000 * i)));
  const activeThisWeek = weekDays.filter((d) => me.days.includes(d)).length;
  const goalPct = Math.min(100, Math.round((activeThisWeek * 100) / Math.max(1, me.goal)));

  const upcomingLive = data.events.filter((e) => new Date(e.date).getTime() > now);
  const pendingAssignments = data.assignments.filter(
    (a) => !data.submissions.some((s) => s.assignment === a.id && s.student === me.id),
  );
  const pendingQuizzes = courses.flatMap((c) =>
    lessons(c)
      .filter((l) => quizFor(data, c, l).length > 0 && me.done.includes(l.id) && !me.results[l.id])
      .map((l) => ({ course: c, lesson: l })),
  );
  const openTasks = me.tasks.filter((x) => !x.done).slice(0, 3);

  return (
    <>
      {/* Welcome Banner with Level & Quick Actions */}
      <section className="welcome flex-wrap gap-5">
        <div className="stack gap-3 max-w-xl">
          <div className="row flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-bold">
              <Sparkles size={14} />
              {t('المستوى', 'Level')} {num(lvl.level)} · {v(lvl.current.title)}
            </span>
            {streak(me) > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-3 py-1 text-xs font-bold">
                <Flame size={14} />
                {num(streak(me))} {t('أيام متتالية', 'day streak')}
              </span>
            )}
          </div>
          <h2 className="text-2xl md:text-[28px]">
            {t('أهلًا،', 'Hi,')} {studentName(me, lang).split(' ')[0]}!
          </h2>
          <p className="text-white/90 text-sm md:text-base">
            {lvl.next
              ? t(
                  `باقي ${num(lvl.next.min - xp)} نقطة للوصول إلى مستوى «${lvl.next.title.ar}». واصل يا بطل!`,
                  `${num(lvl.next.min - xp)} XP away from ${lvl.next.title.en}. Keep going!`,
                )
              : t('وصلت لأعلى مستوى على المنصة! استمر في التفوق.', 'You reached the top level! Keep shining.')}
          </p>
          <div className="h-2 rounded-full bg-white/25 overflow-hidden max-w-sm">
            <span className="block h-full bg-amber-300 rounded-full transition-all" style={{ width: `${lvl.pct}%` }} />
          </div>
          <div className="row flex-wrap gap-2 pt-1">
            {current && lesson ? (
              <Button asChild variant="accent" size="sm">
                <Link href={`/learn/${current.id}?lesson=${lesson.id}`}>
                  <Play size={16} fill="currentColor" />
                  {t('أكمل المذاكرة', 'Resume studying')}
                </Link>
              </Button>
            ) : (
              <Button asChild variant="accent" size="sm">
                <Link href="/courses">{t('استكشف الكورسات', 'Explore courses')}</Link>
              </Button>
            )}
            <Link
              href="/student/wallet"
              className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-bold"
            >
              <Ticket size={16} />
              {t('شحن كود سنتر', 'Redeem code')}
            </Link>
          </div>
        </div>
        <Image unoptimized src={spec.icon} alt="" width={160} height={160} className="hidden md:block !w-36 h-auto" />
      </section>

      <StudentMetrics me={me} />

      <div className="board-split">
        <div className="stack gap-5">
          {/* Continue Learning */}
          {current && lesson ? (
            <section className="card padded stack">
              <BoardHeading title={t('أكمل من حيث توقفت', 'Continue learning')} href="/student/courses" />
              <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                <Image
                  src={courseImage(current)}
                  alt=""
                  width={200}
                  height={120}
                  className="object-cover rounded-xl w-full sm:w-44 aspect-[1.6] shrink-0"
                />
                <div className="stack gap-2 flex-1 min-w-0">
                  <h3 className="t4 truncate">{v(current.title)}</h3>
                  <p className="sub truncate">
                    {v(lesson.title)}
                    {savedPos > 0 && (
                      <>
                        {' · '}
                        <bdi className="text-primary font-bold" dir="ltr">
                          {clock(savedPos)}
                        </bdi>
                      </>
                    )}
                  </p>
                  <div>
                    <div className="between mb-1.5 text-xs">
                      <span className="text-muted">{t('نسبة الإكمال', 'Completed')}</span>
                      <b className="text-primary">{num(progress(current, me))}%</b>
                    </div>
                    <Progress value={progress(current, me)} />
                  </div>
                </div>
              </div>
              <div className="row flex-wrap gap-2">
                <Button asChild className="flex-1">
                  <Link href={`/learn/${current.id}?lesson=${lesson.id}`}>
                    <Play fill="currentColor" />
                    {t('متابعة الدرس', 'Resume lesson')}
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/student/notes">
                    <NotebookPen size={18} />
                    {t('ملاحظاتي', 'My notes')}
                  </Link>
                </Button>
              </div>
            </section>
          ) : (
            <section className="card padded stack items-center text-center py-10">
              <span className="ico">
                <GraduationCap />
              </span>
              <h3 className="t4">{t('ابدأ رحلتك التعليمية الآن', 'Start your learning journey')}</h3>
              <p className="sub">
                {t('اشترك في كورس أو فعّل كود سنتر للبدء.', 'Enroll in a course or redeem a center code to begin.')}
              </p>
              <div className="row flex-wrap justify-center">
                <Button asChild>
                  <Link href="/courses">{t('تصفح الكورسات', 'Browse courses')}</Link>
                </Button>
                <Button asChild variant="soft">
                  <Link href="/student/wallet">{t('تفعيل كود', 'Redeem code')}</Link>
                </Button>
              </div>
            </section>
          )}

          {/* Actionable To-Do / Due Soon */}
          {(pendingAssignments.length > 0 || pendingQuizzes.length > 0 || openTasks.length > 0) && (
            <section className="card padded stack">
              <BoardHeading title={t('مطلوب منك الآن', 'Up next for you')} href="/student/schedule" />
              {pendingAssignments.slice(0, 2).map((a) => (
                <Link
                  key={a.id}
                  href={`/student/assignments?course=${a.course}`}
                  className="between gap-3 p-3 rounded-xl bg-panel hover:bg-wash transition"
                >
                  <span className="row gap-3 min-w-0">
                    <span className="ico yellow w-10 h-10">
                      <FileCheck2 size={19} />
                    </span>
                    <span className="min-w-0">
                      <b className="block text-sm truncate">{v(a.title)}</b>
                      <small className="text-muted">
                        {t('آخر موعد:', 'Due:')} {date(a.due)}
                      </small>
                    </span>
                  </span>
                  <span className="badge yellow shrink-0">{t('واجب', 'Homework')}</span>
                </Link>
              ))}
              {pendingQuizzes.slice(0, 2).map(({ course, lesson: l }) => (
                <Link
                  key={l.id}
                  href={`/quiz/${course.id}?lesson=${l.id}`}
                  className="between gap-3 p-3 rounded-xl bg-panel hover:bg-wash transition"
                >
                  <span className="row gap-3 min-w-0">
                    <span className="ico blue w-10 h-10">
                      <ClipboardList size={19} />
                    </span>
                    <span className="min-w-0">
                      <b className="block text-sm truncate">{v(l.title)}</b>
                      <small className="text-muted">{v(course.title)}</small>
                    </span>
                  </span>
                  <span className="badge blue shrink-0">{t('اختبار', 'Quiz')}</span>
                </Link>
              ))}
              {openTasks.map((task) => (
                <label key={task.id} className="row gap-3 p-3 rounded-xl bg-panel cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.done}
                    className="size-4 shrink-0"
                    onChange={async () => {
                      if (await act('task', { op: 'toggle', id: task.id }))
                        toast.success(t('أحسنت! تم إنجاز المهمة', 'Task completed!'));
                    }}
                  />
                  <span className="text-sm font-semibold flex-1 truncate">{task.text}</span>
                  {task.due && <small className="text-xs text-muted shrink-0">{date(task.due)}</small>}
                </label>
              ))}
            </section>
          )}

          {/* Course Progress */}
          {!!courses.length && (
            <section className="card padded stack">
              <BoardHeading title={t('تقدّم الكورسات', 'Course progress')} href="/student/courses" />
              {courses.slice(0, 4).map((c) => {
                const doneCount = lessons(c).filter((l) => me.done.includes(l.id)).length;
                const total = lessons(c).length;
                return (
                  <Link
                    className="row gap-4 border-t pt-3 hover:text-primary transition"
                    href={`/learn/${c.id}`}
                    key={c.id}
                  >
                    <ProgressRing value={progress(c, me)} size={62} stroke={6} />
                    <div className="min-w-0 flex-1">
                      <b className="block truncate">{v(c.title)}</b>
                      <p className="sub">
                        {num(doneCount)} / {num(total)} {t('دروس مكتملة', 'lessons completed')}
                      </p>
                    </div>
                    <ArrowLeft className="ms-auto mirror text-primary shrink-0" size={18} />
                  </Link>
                );
              })}
            </section>
          )}
        </div>

        <div className="stack gap-5">
          {/* Weekly Goal & Activity Heatmap */}
          <section className="card padded stack gap-4">
            <BoardHeading
              title={t('هدفك الأسبوعي', 'Weekly goal')}
              href="/student/schedule"
              linkLabel={t('تعديل', 'Edit')}
            />
            <div className="row gap-4">
              <ProgressRing value={goalPct} size={74} stroke={7} />
              <div>
                <b className="row gap-1.5 text-sm">
                  <Target size={17} className="text-primary" />
                  {num(activeThisWeek)} / {num(me.goal)} {t('أيام مذاكرة', 'study days')}
                </b>
                <p className="sub mt-1">
                  {activeThisWeek >= me.goal
                    ? t('رائع! حققت هدف هذا الأسبوع.', 'Awesome! You hit your weekly goal.')
                    : t(
                        `تبقّى ${num(me.goal - activeThisWeek)} أيام لتحقيق هدفك.`,
                        `${num(me.goal - activeThisWeek)} more day(s) to reach your goal.`,
                      )}
                </p>
              </div>
            </div>
            <ActivityHeatmap days={me.days} count={28} />
          </section>

          {/* Upcoming Live */}
          <section className="card padded stack">
            <BoardHeading title={t('الحصص القادمة', 'Upcoming live')} href="/student/schedule" />
            {upcomingLive.length ? (
              upcomingLive.slice(0, 2).map((e) => (
                <div key={e.id} className="between flex-wrap gap-2 pt-3 border-t">
                  <div className="row gap-3 min-w-0">
                    <span className="ico blue w-10 h-10">
                      <CalendarClock size={19} />
                    </span>
                    <div className="min-w-0">
                      <b className="text-sm block truncate">{v(e.title)}</b>
                      <p className="sub">{date(e.date, true)}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="soft" asChild>
                    <a href={e.url} target="_blank" rel="noreferrer">
                      <Video size={16} />
                      {t('انضمام', 'Join')}
                    </a>
                  </Button>
                </div>
              ))
            ) : (
              <p className="sub">{t('لا توجد حصص مجدولة حاليًا', 'No scheduled classes')}</p>
            )}
          </section>

          <Badges me={me} compact />
          <Notifications me={me} compact />
        </div>
      </div>
    </>
  );
}

export function Badges({ me, compact = false }: { me: Student; compact?: boolean }) {
  const { t, data } = useApp();
  const subject = resolveSubject(data.site);
  const badges = [
    {
      icon: GraduationCap,
      title: t('البداية القوية', 'Strong start'),
      label: t('أكمل أول درس', 'Finish one lesson'),
      yes: me.done.length >= 1,
      tone: 'blue',
    },
    {
      icon: Flame,
      title: t('شعلة النشاط', 'On fire'),
      label: t('تعلّم ٣ أيام متتالية', 'Learn 3 days in a row'),
      yes: streak(me) >= 3,
      tone: 'yellow',
    },
    {
      icon: Medal,
      title: t('الدرجة النهائية', 'Perfect score'),
      label: t('احصل على ١٠٠٪ في اختبار', 'Score 100% in a quiz'),
      yes: Object.values(me.results).some((r) => r.score === 100),
      tone: 'green',
    },
    {
      icon: Trophy,
      title: t(`بطل ${subject.ar}`, `${subject.en} champ`),
      label: t('أتمم ١٠ دروس', 'Complete 10 lessons'),
      yes: me.done.length >= 10,
      tone: '',
    },
    {
      icon: NotebookPen,
      title: t('مدوّن متميز', 'Note taker'),
      label: t('اكتب ملاحظات في درسين', 'Write notes on 2 lessons'),
      yes: Object.keys(me.notes).length >= 2,
      tone: 'blue',
    },
    {
      icon: FileCheck2,
      title: t('منجز الواجبات', 'Homework pro'),
      label: t('سلّم أول واجب لك', 'Submit your first homework'),
      yes: data.submissions.some((s) => s.student === me.id),
      tone: 'green',
    },
    {
      icon: Award,
      title: t('خريج متفوق', 'Certified'),
      label: t('احصل على أول شهادة', 'Earn your first certificate'),
      yes: data.certificates.length >= 1,
      tone: 'yellow',
    },
    {
      icon: Zap,
      title: t('مثابر الأسبوع', 'Week warrior'),
      label: t('تعلّم ٧ أيام متتالية', '7-day learning streak'),
      yes: streak(me) >= 7,
      tone: 'red',
    },
  ];
  const shown = compact ? badges.slice(0, 4) : badges;
  return (
    <section className="card padded stack">
      <BoardHeading title={t('شارات الإنجاز', 'Badges')} href={compact ? '/student/achievements' : undefined} />
      <div className={compact ? 'stack gap-3' : 'grid sm:grid-cols-2 gap-3'}>
        {shown.map((b) => (
          <div
            className={cn(
              'row gap-3 p-2.5 rounded-xl',
              !compact && (b.yes ? 'bg-wash border border-primary/20' : 'bg-panel opacity-75'),
            )}
            key={b.title}
          >
            <span className={cn('ico w-11 h-11', b.yes ? b.tone : 'bg-panel text-muted')}>
              <b.icon size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <b className="text-sm block truncate">{b.title}</b>
              <p className="sub truncate">{b.label}</p>
            </div>
            {b.yes ? (
              <Check className="ms-auto text-success shrink-0" size={18} />
            ) : (
              <LockKeyhole className="ms-auto text-muted shrink-0" size={16} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
