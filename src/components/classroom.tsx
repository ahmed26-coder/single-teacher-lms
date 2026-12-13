'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ListVideo,
  LockKeyhole,
  Medal,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Forbidden, Progress } from './shared';
import { VideoPlayer } from './video-player';
import { Button } from './ui/button';
import { Modal } from './ui/dialog';
import { Curriculum } from './curriculum';
import { LessonTabs } from './lesson-tabs';
import {
  hasAccess,
  lessons,
  nextLesson,
  pickCourse,
  progress,
  quizFor,
  type Course,
  type Lesson,
} from '@/lib/model';
import { cn } from '@/lib/utils';

export function Classroom({ id }: { id: string }) {
  const { data, me } = useApp();
  const query = useSearchParams();
  const c = pickCourse(data, id);
  const student = data.role === 'student' ? me : undefined;
  const [initial] = useState(() =>
    c && student?.courses.includes(c.id) ? nextLesson(c, student)?.id : undefined,
  );
  if (!c) return <Forbidden />;
  const lesson = lessons(c).find((l) => l.id === (query.get('lesson') || initial)) || lessons(c)[0];
  if (!lesson || !hasAccess(c, lesson, data.role, student)) return <Forbidden />;
  return <Learning key={lesson.id} course={c} lesson={lesson} />;
}
function Learning({ course: c, lesson: l }: { course: Course; lesson: Lesson }) {
  const { t, v, num, me, data, grade, act } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('overview');
  const [busy, setBusy] = useState(false);
  const [ended, setEnded] = useState(false);
  const student = data.role === 'student' ? me : undefined;
  const teacher = data.role === 'teacher';
  const paid = student?.courses.includes(c.id);
  const list = lessons(c);
  const index = list.findIndex((i) => i.id === l.id);
  const next = list[index + 1];
  const unlocked = !!next && hasAccess(c, next, data.role, student);
  const done = student?.done.includes(l.id);
  const result = student?.results[l.id];
  const pct = progress(c, student);
  const award = data.certificates.find((a) => a.course === c.id && a.student === student?.id);
  const quiz = `/quiz/${c.id}?lesson=${l.id}`;
  const hasQuiz = quizFor(data, c, l).length > 0;
  const gate = c.gated && (!result || result.score < 60) && !teacher;
  const path = `/learn/${c.id}?lesson=${l.id}`;
  const select = (item: Lesson) => {
    setOpen(false);
    router.push(`/learn/${c.id}?lesson=${item.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  async function complete(go = false) {
    if (!paid && !teacher) {
      if (student && c.price === 0) {
        if (await act('buy', { id: c.id, method: 'free' }))
          toast.success(t('تمت إضافة الكورس', 'Course added'));
        return;
      }
      router.push(
        !student && c.price === 0
          ? '/login?next=' + encodeURIComponent('/checkout/' + c.id)
          : '/courses/' + c.id + '#buy',
      );
      return;
    }
    if (!done && !teacher) {
      setBusy(true);
      const r = await act('complete', { course: c.id, id: l.id });
      setBusy(false);
      if (!r) return;
      toast.success(t('أحسنت! أتممت الدرس وحصلت على ١٠٠ نقطة.', 'Well done! Lesson complete · +100 points.'));
      if (r.data?.certificates.some((a) => a.course === c.id) && !award) {
        router.push('/student/certificates');
        return;
      }
    }
    if (go) {
      if (gate) {
        if (hasQuiz) router.push(quiz);
        else toast.info(t('لم ينشر المدرس الاختبار بعد', 'The quiz has not been published yet'));
        return;
      }
      if (next && unlocked) select(next);
      else if (award) router.push('/certificate/' + award.id);
      else if (teacher) router.push('/teacher/courses');
      else router.push('/student/courses');
    }
  }
  const outline = (
    <>
      <div className="between mb-3">
        <b className="text-base">{t('تقدّم الكورس', 'Course progress')}</b>
        <span className="text-primary font-bold">{num(pct)}%</span>
      </div>
      <Progress value={pct} />
      <p className="sub py-3">
        {num(list.filter((a) => student?.done.includes(a.id)).length)} {t('من', 'of')} {num(list.length)}{' '}
        {t('دروس مكتملة', 'lessons completed')}
      </p>
      <div className="border-t">
        <Curriculum course={c} active={l.id} onSelect={select} />
      </div>
    </>
  );
  return (
    <main className="page pt-6">
      <div className="wrap max-w-[1380px]">
        <div className="between mb-5 flex-wrap">
          <div className="row gap-3">
            <Button asChild size="icon" variant="outline" aria-label={t('العودة', 'Back')}>
              <Link href={teacher ? '/teacher/courses' : paid ? '/student/courses' : '/courses/' + c.id}>
                <ArrowRight className="mirror" />
              </Link>
            </Button>
            <div>
              <span className="text-xs text-primary font-bold">
                {teacher
                  ? t('معاينة كطالب', 'Student preview')
                  : paid
                    ? grade(c.grade)
                    : t('معاينة مجانية', 'Free preview')}
              </span>
              <h1 className="t3 leading-snug">{v(c.title)}</h1>
            </div>
          </div>
          <div className="row flex-wrap">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setOpen(true)}>
              <ListVideo />
              {t('محتوى الكورس', 'Curriculum')}
            </Button>
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                setTab('assistant');
                document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <Sparkles />
              {t('مساعد الدرس', 'Lesson assistant')}
            </Button>
          </div>
        </div>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(290px,29%)] items-start gap-6">
          <div className="stack min-w-0 gap-5">
            <VideoPlayer
              lesson={l}
              course={c}
              onEnd={() => {
                setEnded(true);
                if (paid && !done) void complete();
              }}
            />
            <div className="between gap-3 flex-wrap">
              <div>
                <p className="text-primary text-sm font-bold">
                  {t('الدرس', 'Lesson')} {num(index + 1)} / {num(list.length)}
                </p>
                <h2 className="t3">{v(l.title)}</h2>
              </div>
              <div className="row flex-wrap">
                {paid || teacher ? (
                  <>
                    {!teacher && (
                      <Button
                        variant={done ? 'ghost' : 'outline'}
                        disabled={busy || done}
                        className={cn(done && 'text-success disabled:opacity-100')}
                        onClick={() => complete()}
                      >
                        <CheckCircle2 />
                        {done ? t('مكتمل', 'Completed') : t('تم الإكمال', 'Mark complete')}
                      </Button>
                    )}
                    <Button disabled={busy} onClick={() => complete(true)}>
                      {gate ? <LockKeyhole /> : award && !next ? <Award /> : null}
                      {gate
                        ? t('اختبار الدرس', 'Take quiz')
                        : next
                          ? t('الدرس التالي', 'Next lesson')
                          : award
                            ? t('عرض الشهادة', 'View certificate')
                            : t('إنهاء الكورس', 'Finish course')}
                      <ArrowLeft className="mirror" />
                    </Button>
                  </>
                ) : (
                  <Button variant="accent" onClick={() => complete()}>
                    {c.price
                      ? t('اشترك في الكورس', 'Enroll in course')
                      : t('أضف الكورس مجانًا', 'Add free course')}
                    <ArrowLeft className="mirror" />
                  </Button>
                )}
              </div>
            </div>
            {ended && !paid && !teacher && (
              <p className="badge yellow p-3">
                {t(
                  'انتهت المعاينة. اشترك لحفظ التقدم وفتح الاختبارات.',
                  'Preview finished. Enroll to save progress and unlock quizzes.',
                )}
              </p>
            )}
            <div id="tools">
              <LessonTabs lesson={l} course={c} active={tab} setTab={setTab} path={path} />
            </div>
            {paid && hasQuiz && (
              <section className="card padded between flex-wrap gap-5">
                <div className="row gap-4">
                  <span className="ico yellow">
                    <ClipboardCheck />
                  </span>
                  <div>
                    <h3 className="t4">{t('اختبر فهمك للدرس', 'Check your understanding')}</h3>
                    <p className="sub">
                      {result
                        ? `${t('أفضل نتيجة', 'Best score')}: ${num(result.score)}%`
                        : t('درجة النجاح ٦٠٪ · التصحيح بعد التسليم', '60% to pass · Feedback after submission')}
                    </p>
                  </div>
                </div>
                <Button asChild variant="soft">
                  <Link href={quiz}>
                    {result ? t('إعادة الاختبار', 'Retry quiz') : t('ابدأ الاختبار', 'Start quiz')}
                    <ArrowLeft className="mirror" />
                  </Link>
                </Button>
              </section>
            )}
          </div>
          <aside className="card p-5 min-w-0 sticky top-[calc(var(--nav)+18px)] max-h-[calc(100dvh-var(--nav)-44px)] overflow-auto hidden lg:block">
            <div className="row mb-4 text-lg font-extrabold">
              <ListVideo className="text-primary" />
              {t('محتوى الكورس', 'Course curriculum')}
            </div>
            {outline}
            {paid && (
              <div className="bg-wash rounded-xl p-4 mt-3">
                <p className="row text-sm font-bold">
                  <Medal size={19} className="text-primary" />
                  {t('تحدّي اليوم', 'Today’s challenge')}
                </p>
                <p className="sub mt-1">
                  {t(
                    'أتمّ درسًا واجتز اختباره لتحصل على نقاط إضافية.',
                    'Complete one lesson and pass its quiz to earn extra points.',
                  )}
                </p>
              </div>
            )}
            {!paid && !teacher && (
              <Link className="link text-sm" href={'/courses/' + c.id}>
                <BookOpen size={17} />
                {t('تفاصيل الكورس', 'Course details')}
              </Link>
            )}
          </aside>
        </div>
        <button className="card between w-full !p-4 mt-5 lg:hidden" onClick={() => setOpen(true)}>
          <span className="row font-bold">
            <ListVideo className="text-primary" />
            {t('منهج الكورس', 'Curriculum')}
          </span>
          <span className="row text-success">
            <Check size={17} />
            {num(pct)}%
          </span>
        </button>
        <Modal open={open} onClose={() => setOpen(false)} title={t('محتوى الكورس', 'Course curriculum')} sheet>
          {outline}
        </Modal>
      </div>
    </main>
  );
}
