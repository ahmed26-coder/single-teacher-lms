'use client';
import Link from 'next/link';
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Award, CheckCircle2, Clock, FileText, Flag, Hourglass, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Button } from './ui/button';
import { Forbidden, Progress } from './shared';
import { attemptPercent, examHasEssay, examPoints, lessons, pickCourse, scopeLabel, type Exam } from '@/lib/model';
import { clock, cn } from '@/lib/utils';

export function ExamRunner({ id }: { id: string }) {
  const { data, me, t, v, act, num, grade } = useApp();
  const router = useRouter();
  const exam = data.exams.find((e) => e.id === id);
  if (!exam || !me || data.role !== 'student') return <Forbidden />;
  return <Runner key={exam.id} exam={exam} />;
}

function Runner({ exam }: { exam: Exam }) {
  const { data, me, t, v, act, num, grade, date } = useApp();
  const router = useRouter();
  const course = pickCourse(data, exam.course);
  const previous = data.attempts.find((a) => a.exam === exam.id);
  const [phase, setPhase] = useState<'intro' | 'test' | 'done'>(previous ? 'done' : 'intro');
  const [answers, setAnswers] = useState<(number | string)[]>(() => exam.questions.map(() => -1));
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(exam.duration * 60);
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<{ score?: number; info?: string } | null>(null);
  const deadline = useRef(0);
  const sent = useRef(false);
  const essay = examHasEssay(exam);
  const totalPoints = examPoints(exam);

  const attempt = data.attempts.find((a) => a.exam === exam.id);
  const visibleScore = useMemo(() => {
    if (!attempt) return null;
    if (attempt.status === 'pending') return 'pending';
    if (exam.showResults === 'instant' || exam.resultsPublished) return attemptPercent(exam, attempt);
    return 'hidden';
  }, [attempt, exam]);

  useEffect(() => {
    if (phase !== 'test') return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [phase]);

  const start = () => {
    deadline.current = Date.now() + exam.duration * 60 * 1000;
    setLeft(exam.duration * 60);
    setAnswers(exam.questions.map(() => -1));
    setIndex(0);
    sent.current = false;
    setPhase('test');
  };

  const submit = async () => {
    if (sent.current || busy) return;
    sent.current = true;
    setBusy(true);
    const res = await act('submitExam', {
      id: exam.id,
      answers,
      seconds: exam.duration * 60 - left,
    });
    setBusy(false);
    if (!res) {
      sent.current = false;
      return;
    }
    setOutcome({ score: res.score, info: res.info });
    setPhase('done');
    toast.success(t('تم تسليم الامتحان', 'Exam submitted'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const autoSubmit = useEffectEvent(() => {
    if (phase === 'test' && left === 0 && !sent.current) void submit();
  });
  useEffect(() => {
    autoSubmit();
  }, [left, phase]);

  const setAnswer = (value: number | string) =>
    setAnswers((old) => old.map((a, i) => (i === index ? value : a)));
  const answered = answers.filter((a) => a !== -1 && String(a).trim() !== '').length;

  if (phase === 'intro') {
    return (
      <main className="page">
        <div className="wrap max-w-[700px] stack gap-5">
          <Link href="/student/quizzes" className="link">
            <ArrowRight size={18} className="mirror" />
            {t('العودة للاختبارات', 'Back to quizzes')}
          </Link>
          <section className="card padded stack gap-4">
            <div className="between flex-wrap gap-2">
              <span className="badge">
                <FileText size={14} />
                {t('امتحان', 'Exam')}
              </span>
              {course && <span className="badge blue">{v(course.title)}</span>}
            </div>
            <h1 className="t1 text-3xl">{v(exam.title)}</h1>
            {exam.instructions.ar && <p className="sub">{v(exam.instructions)}</p>}
            <div className="board-metrics">
              <div className="card p-3 text-center">
                <Clock className="mx-auto text-primary" size={20} />
                <b className="block mt-1">{num(exam.duration)} {t('دقيقة', 'min')}</b>
              </div>
              <div className="card p-3 text-center">
                <FileText className="mx-auto text-primary" size={20} />
                <b className="block mt-1">{num(exam.questions.length)} {t('أسئلة', 'questions')}</b>
              </div>
              <div className="card p-3 text-center">
                <Award className="mx-auto text-primary" size={20} />
                <b className="block mt-1">{num(totalPoints)} {t('درجة', 'pts')}</b>
              </div>
              <div className="card p-3 text-center">
                <CheckCircle2 className="mx-auto text-primary" size={20} />
                <b className="block mt-1">{num(exam.passScore)}% {t('نجاح', 'pass')}</b>
              </div>
            </div>
            <div className="row flex-wrap gap-2">
              <span className="badge">{v(scopeLabel(exam, course))}</span>
              {essay && <span className="badge yellow">{t('يشمل سؤالًا مقاليًا يصححه المعلم', 'Includes a teacher-graded essay')}</span>}
              <span className="badge">{exam.showResults === 'instant' ? t('النتيجة تظهر فورًا', 'Instant result') : t('النتيجة بعد إعلان المعلم', 'Result after teacher publishes')}</span>
            </div>
            <Button size="lg" onClick={start} disabled={!exam.published && data.role === 'student'}>
              {previous ? t('إعادة الامتحان', 'Retake exam') : t('ابدأ الامتحان', 'Start exam')}
            </Button>
            {previous && (
              <p className="sub">
                {t('محاولتك السابقة:', 'Your last attempt:')}{' '}
                {previous.status === 'pending'
                  ? t('بانتظار تصحيح المقالي', 'Essay awaiting grading')
                  : `${num(attemptPercent(exam, previous))}% · ${date(previous.date)}`}
              </p>
            )}
          </section>
        </div>
      </main>
    );
  }

  if (phase === 'done') {
    const score = outcome?.score ?? (visibleScore === 'pending' || visibleScore === 'hidden' ? undefined : visibleScore ?? undefined);
    const pending = visibleScore === 'pending' || outcome?.info === 'PENDING_ESSAY';
    const hidden = visibleScore === 'hidden' && !pending;
    const passed = (score ?? 0) >= exam.passScore;
    return (
      <main className="page">
        <div className="wrap max-w-[760px] stack gap-5">
          <section className={cn('card padded stack items-center text-center gap-3', passed && 'border-success/40')}>
            <span className={cn('grid place-items-center rounded-full h-24 w-24 font-extrabold text-2xl', pending ? 'yellow' : hidden ? 'blue' : passed ? 'green' : 'red')}>
              {pending || hidden ? <Hourglass size={34} /> : `${num(score || 0)}%`}
            </span>
            <h1 className="t2">
              {pending
                ? t('تم التسليم — بانتظار تصحيح المقالي', 'Submitted — essay awaiting review')
                : hidden
                  ? t('تم التسليم بنجاح', 'Submitted successfully')
                  : passed
                    ? t('مبروك، نجحت!', 'Congratulations, you passed!')
                    : t('تحتاج مراجعة', 'Needs review')}
            </h1>
            <p className="sub">
              {pending
                ? t('صححنا الاختيار وصح/خطأ تلقائيًا. سيراجع المعلم أو المساعد السؤال المقالي وتظهر نتيجتك النهائية بعدها.', 'Objective questions were auto-graded. Your teacher will grade the essay and your final result will appear.')
                : hidden
                  ? t('سيعلن المعلم النتائج قريبًا. يمكنك متابعة حالتها من صفحة الاختبارات.', 'Your teacher will announce results soon. Track it from the quizzes page.')
                  : `${v(exam.title)} · ${date(new Date().toISOString())}`}
            </p>
            <div className="row flex-wrap justify-center gap-2">
              <Button asChild variant="outline">
                <Link href="/student/quizzes">{t('كل الاختبارات', 'All quizzes')}</Link>
              </Button>
              {course && (
                <Button asChild>
                  <Link href={`/learn/${course.id}`}>{t('متابعة الدرس', 'Continue learning')}</Link>
                </Button>
              )}
            </div>
          </section>
          {attempt?.feedback && (
            <section className="card padded">
              <b className="text-sm">{t('ملاحظات المصحح:', 'Grader feedback:')}</b>
              <p className="sub mt-1">{attempt.feedback}</p>
            </section>
          )}
        </div>
      </main>
    );
  }

  const q = exam.questions[index];
  return (
    <main className="page">
      <div className="wrap max-w-[820px] stack gap-4">
        <div className="between flex-wrap gap-2">
          <span className="badge">{v(exam.title)}</span>
          <div className="row gap-2">
            <span className={cn('badge text-base', left < 60 && 'red')}>
              <Clock size={16} />
              <bdi dir="ltr">{clock(left)}</bdi>
            </span>
            <Button size="sm" variant="outline" onClick={() => setPhase('intro')}>
              {t('إنهاء', 'Exit')}
            </Button>
          </div>
        </div>
        <Progress value={Math.round(((index + 1) / exam.questions.length) * 100)} />
        <section className="card padded stack gap-4">
          <div className="between flex-wrap gap-2">
            <p className="text-sm text-primary font-bold">
              {t('السؤال', 'Question')} {num(index + 1)} / {num(exam.questions.length)}
            </p>
            <div className="row gap-1.5">
              <span className="badge">
                {q.type === 'mcq' ? t('اختيار متعدد', 'MCQ') : q.type === 'tf' ? t('صح/خطأ', 'True/False') : t('مقالي', 'Essay')}
              </span>
              <span className="badge green">{num(q.points)} {t('درجة', 'pts')}</span>
            </div>
          </div>
          <h2 className="t3">{v(q.prompt)}</h2>
          {q.type === 'essay' ? (
            <textarea
              className="control"
              rows={7}
              maxLength={4000}
              placeholder={t('اكتب إجابتك المقالية هنا…', 'Write your essay answer here…')}
              value={String(answers[index] === -1 ? '' : answers[index])}
              onChange={(e) => setAnswer(e.target.value)}
            />
          ) : (
            <fieldset className="stack gap-2">
              {q.options.map((opt, k) => (
                <label key={k} className={cn('row gap-3 p-3.5 rounded-xl border cursor-pointer hover:bg-panel', answers[index] === k && 'bg-wash border-primary font-bold')}>
                  <input type="radio" className="size-5" name={`q-${q.id}`} checked={answers[index] === k} onChange={() => setAnswer(k)} />
                  {v(opt)}
                </label>
              ))}
            </fieldset>
          )}
          <div className="between flex-wrap gap-2 border-t pt-3">
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              <ArrowRight size={17} className="mirror" />
              {t('السابق', 'Previous')}
            </Button>
            <div className="row gap-2">
              <span className="sub">{num(answered)} / {num(exam.questions.length)} {t('تمت الإجابة', 'answered')}</span>
              {index < exam.questions.length - 1 ? (
                <Button onClick={() => setIndex(index + 1)}>{t('التالي', 'Next')}</Button>
              ) : (
                <Button variant="accent" disabled={busy} onClick={submit}>
                  <Send size={16} />
                  {t('تسليم الامتحان', 'Submit exam')}
                </Button>
              )}
            </div>
          </div>
        </section>
        <div className="row flex-wrap gap-1.5 justify-center">
          {exam.questions.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${t('سؤال', 'Question')} ${i + 1}`}
              className={cn(
                'size-9 rounded-lg text-sm font-bold border',
                i === index ? 'bg-primary text-white border-primary' : answers[i] !== -1 && String(answers[i]).trim() !== '' ? 'bg-success/10 border-success/40 text-success' : 'bg-panel',
              )}
            >
              {num(i + 1)}
            </button>
          ))}
        </div>
        <Button variant="soft" disabled={busy} onClick={submit}>
          <Flag size={16} />
          {t('تسليم نهائي', 'Final submit')}
        </Button>
      </div>
    </main>
  );
}
