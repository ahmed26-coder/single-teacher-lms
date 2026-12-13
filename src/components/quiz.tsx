'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  HelpCircle,
  Medal,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useApp } from './platform';
import { Button } from './ui/button';
import { Empty, Forbidden, Progress } from './shared';
import { REVIEW_MODE } from '@/lib/review';
import { clock, cn } from '@/lib/utils';
import {
  hasAccess,
  lessons,
  nextLesson,
  pickCourse,
  quizFor,
  type ActionResult,
  type Course,
  type Lesson,
  type Question,
} from '@/lib/model';

export function Quiz({ id }: { id: string }) {
  const { t, me, data } = useApp();
  const params = useSearchParams();
  const c = pickCourse(data, id);
  if (!c || data.role !== 'student' || !me || (!me.courses.includes(id) && !REVIEW_MODE)) return <Forbidden />;
  const l = lessons(c).find((v) => v.id === params.get('lesson')) || nextLesson(c, me);
  if (!hasAccess(c, l, data.role, me)) return <Forbidden />;
  const questions = quizFor(data, c, l);
  if (!questions.length)
    return (
      <main className="page">
        <div className="wrap">
          <Empty title={t('لا يوجد اختبار لهذا الدرس بعد', 'No quiz for this lesson yet')}>
            <Button asChild>
              <Link href={`/learn/${id}?lesson=${l.id}`}>{t('العودة إلى الدرس', 'Back to lesson')}</Link>
            </Button>
          </Empty>
        </div>
      </main>
    );
  return <Attempt key={l.id} course={c} lesson={l} questions={questions} />;
}
function Attempt({ course, lesson, questions }: { course: Course; lesson: Lesson; questions: Question[] }) {
  const { t, v, num, act, data, me } = useApp();
  const count = questions.length;
  const initial = count * 60;
  const [step, setStep] = useState<'start' | 'test' | 'review' | 'result'>('start');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(Array(count).fill(-1));
  const [left, setLeft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<ActionResult>();
  const deadline = useRef(0);
  const submitted = useRef(false);
  const running = step === 'test' || step === 'review';
  const done = answers.filter((n) => n >= 0).length;
  const q = questions[index];
  const path = `/learn/${course.id}?lesson=${lesson.id}`;
  const begin = () => {
    submitted.current = false;
    setAnswers(Array(count).fill(-1));
    setLeft(initial);
    setIndex(0);
    deadline.current = Date.now() + initial * 1000;
    setStep('test');
    setOut(undefined);
  };
  async function send() {
    if (submitted.current) return;
    submitted.current = true;
    setBusy(true);
    const r = await act('quiz', { course: course.id, lesson: lesson.id, answers });
    setBusy(false);
    if (r) {
      setOut(r);
      setStep('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      submitted.current = false;
      setStep('review');
    }
  }
  const timeUp = useEffectEvent(() => void send());
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) {
        window.clearInterval(id);
        timeUp();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const passed = (out?.score || 0) >= 60;
  const list = lessons(course);
  const next = list[list.findIndex((l) => l.id === lesson.id) + 1];
  const cert = data.certificates.find((c) => c.course === course.id);
  return (
    <main className="page">
      <div className="wrap max-w-[810px] stack gap-6">
        <div className="between">
          <Link className="link text-sm" href={path}>
            <ArrowRight size={19} className="mirror" />
            {t('العودة إلى الدرس', 'Back to lesson')}
          </Link>
          {running && (
            <div className={cn('badge text-base gap-2', left < 30 && 'red')}>
              <Clock3 size={19} />
              <span dir="ltr" className="tabular-nums">
                {clock(left)}
              </span>
            </div>
          )}
        </div>
        <div>
          <p className="text-sm text-primary font-bold">{v(course.title)}</p>
          <h1 className="t1 text-2xl mt-2">
            {t('اختبار', 'Quiz:')} {v(lesson.title)}
          </h1>
        </div>
        {step === 'start' && (
          <section className="card padded stack gap-6">
            <span className="ico">
              <ClipboardList />
            </span>
            <h2 className="t3">{t('جاهز تختبر نفسك؟', 'Ready to check your understanding?')}</h2>
            <div className="flex flex-wrap gap-3">
              <span className="badge blue">
                <HelpCircle size={17} />
                {num(count)} {t('أسئلة', 'questions')}
              </span>
              <span className="badge yellow">
                <Clock3 size={17} />
                {num(count)} {t('دقائق', 'minutes')}
              </span>
              <span className="badge green">
                <Medal size={17} />
                {t('النجاح من ٦٠٪', 'Pass at 60%')}
              </span>
            </div>
            <p className="text-body">
              {t(
                'اختر إجابة لكل سؤال ثم راجع إجاباتك. عند انتهاء الوقت سيتم تسليم إجاباتك تلقائيًا. لا تغادر هذه الصفحة أثناء الاختبار.',
                'Choose one answer per question and review before submitting. Your answers are submitted automatically when time runs out. Stay on this page throughout.',
              )}
            </p>
            {me?.results[lesson.id] && (
              <p className="sub">
                {t('أعلى نتيجة سابقة', 'Previous best')}: {num(me.results[lesson.id].score)}%
              </p>
            )}
            <Button size="lg" onClick={begin}>
              {t('ابدأ الاختبار', 'Start quiz')}
              <ArrowLeft className="mirror" />
            </Button>
          </section>
        )}
        {running && (
          <section className="card padded stack gap-6">
            <div>
              <div className="between sub mb-2">
                <b>{t('الإجابات', 'Answered')}</b>
                <b>
                  {num(done)} / {num(count)}
                </b>
              </div>
              <Progress value={Math.round((100 * done) / count)} />
            </div>
            {step === 'test' ? (
              <>
                <div>
                  <p className="text-primary font-bold text-sm mb-3">
                    {t('السؤال', 'Question')} {num(index + 1)} {t('من', 'of')} {num(count)}
                  </p>
                  <h2 className="t3">{v(q.prompt)}</h2>
                </div>
                <fieldset className="stack gap-3" disabled={busy || !left} aria-label={v(q.prompt)}>
                  {q.options.map((opt, i) => (
                    <label
                      key={q.id + i}
                      className={cn(
                        'row cursor-pointer rounded-xl border p-4 hover:bg-panel gap-3 text-body',
                        answers[index] === i && 'bg-wash border-primary text-primary font-bold',
                      )}
                    >
                      <input
                        type="radio"
                        className="w-5 h-5 shrink-0"
                        name={q.id}
                        checked={answers[index] === i}
                        onChange={() => setAnswers((old) => old.map((n, k) => (k === index ? i : n)))}
                      />
                      {v(opt)}
                    </label>
                  ))}
                </fieldset>
                <div className="between flex-wrap">
                  <Button variant="outline" disabled={!index || busy} onClick={() => setIndex(index - 1)}>
                    <ArrowRight className="mirror" />
                    {t('السابق', 'Previous')}
                  </Button>
                  <Button
                    disabled={busy}
                    onClick={() => (index === count - 1 ? setStep('review') : setIndex(index + 1))}
                  >
                    {index === count - 1 ? t('مراجعة الإجابات', 'Review answers') : t('التالي', 'Next')}
                    <ArrowLeft className="mirror" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h2 className="t3">{t('مراجعة قبل التسليم', 'Review before submitting')}</h2>
                {questions.map((item, i) => (
                  <button
                    key={item.id}
                    disabled={busy || !left}
                    onClick={() => {
                      setIndex(i);
                      setStep('test');
                    }}
                    className="between text-start rounded-xl p-4 bg-panel"
                  >
                    <span className="stack gap-1">
                      <b>
                        {num(i + 1)} · {v(item.prompt)}
                      </b>
                      {answers[i] === -1 ? (
                        <span className="text-danger text-sm">{t('لم تجب بعد', 'Unanswered')}</span>
                      ) : (
                        <span className="sub">{v(item.options[answers[i]])}</span>
                      )}
                    </span>
                    <span className="text-primary text-sm font-bold">{t('تعديل', 'Edit')}</span>
                  </button>
                ))}
                {done < count && (
                  <p className="text-danger">
                    {t('الأسئلة بدون إجابة تُحسب خطأ.', 'Unanswered questions count as incorrect.')}
                  </p>
                )}
                <Button size="lg" disabled={busy} onClick={send}>
                  <Check />
                  {t('تسليم الاختبار', 'Submit quiz')}
                </Button>
              </>
            )}
          </section>
        )}
        {step === 'result' && out && (
          <>
            <section className="card padded stack items-center text-center">
              <div
                className={cn(
                  'grid place-items-center rounded-full h-28 w-28 font-extrabold text-3xl',
                  passed ? 'green' : 'yellow',
                )}
              >
                {num(out.score || 0)}%
              </div>
              <h2 className="t2">
                {passed
                  ? t('ممتاز، اجتزت الاختبار!', 'Well done, you passed!')
                  : t('راجع وحاول مرة أخرى', 'Review and try again')}
              </h2>
              <p className="sub">
                {num(out.corrections?.filter((a, i) => a.correct === answers[i]).length || 0)}{' '}
                {t('إجابات صحيحة من', 'correct out of')} {num(count)}
              </p>
              <div className="row justify-center flex-wrap">
                <Button variant="outline" onClick={begin}>
                  <RotateCcw />
                  {t('إعادة المحاولة', 'Try again')}
                </Button>
                {passed && next && (
                  <Button asChild>
                    <Link href={`/learn/${course.id}?lesson=${next.id}`}>
                      {t('الدرس التالي', 'Next lesson')}
                      <ArrowLeft className="mirror" />
                    </Link>
                  </Button>
                )}
                {passed && cert && !next && (
                  <Button asChild>
                    <Link href={`/certificate/${cert.id}`}>{t('عرض الشهادة', 'View certificate')}</Link>
                  </Button>
                )}
              </div>
            </section>
            <h2 className="t3">{t('تصحيح الإجابات', 'Answer explanations')}</h2>
            {questions.map((item, i) => {
              const result = out.corrections?.[i];
              if (!result) return null;
              const right = answers[i] === result.correct;
              return (
                <article key={item.id} className="card padded stack gap-2">
                  <h3 className="row">
                    {right ? <CheckCircle2 className="text-success" /> : <XCircle className="text-danger" />}
                    {v(item.prompt)}
                  </h3>
                  <p className={right ? 'text-success' : 'text-danger'}>
                    {t('إجابتك:', 'Your answer:')}{' '}
                    {answers[i] < 0 ? t('لم تُجب', 'No answer') : v(item.options[answers[i]])}
                  </p>
                  {!right && (
                    <p className="text-success">
                      {t('الصحيح:', 'Correct:')} {v(item.options[result.correct])}
                    </p>
                  )}
                  <p className="sub">{v(result.feedback)}</p>
                </article>
              );
            })}
          </>
        )}
      </div>
    </main>
  );
}
