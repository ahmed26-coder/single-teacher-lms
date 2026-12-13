'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  FileText,
  LockKeyhole,
  MessageCircleQuestion,
  Plus,
  Send,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Empty } from '../shared';
import { Stat } from '../dashboard';
import { FileUploader } from '../uploader';
import {
  attemptPercent,
  avgScore,
  dateKey,
  examHasEssay,
  hasAccess,
  lessons,
  pickCourse,
  quizFor,
  scopeLabel,
  type Course,
  type Student,
} from '@/lib/model';
import { cn } from '@/lib/utils';

export function Quizzes({ courses, me }: { courses: Course[]; me: Student }) {
  const { t, v, data, num, date } = useApp();
  const [filter, setFilter] = useState<'all' | 'todo' | 'pass' | 'fail'>('all');
  if (!courses.length)
    return (
      <Empty icon={ClipboardList} title={t('لا توجد اختبارات بعد', 'No quizzes yet')}>
        <Button asChild>
          <Link href="/courses">{t('تصفح الكورسات', 'Browse courses')}</Link>
        </Button>
      </Empty>
    );

  const allItems = courses.flatMap((c) =>
    lessons(c)
      .filter((l) => quizFor(data, c, l).length > 0)
      .map((l) => ({ course: c, lesson: l, result: me.results[l.id], can: hasAccess(c, l, 'student', me) })),
  );
  const exams = data.exams.filter((e) => e.published && courses.some((c) => c.id === e.course));
  const attempted = allItems.filter((x) => x.result);
  const passed = attempted.filter((x) => (x.result?.score ?? 0) >= 60);
  const best = attempted.length ? Math.max(...attempted.map((x) => x.result!.score)) : 0;

  return (
    <div className="stack gap-5">
      {exams.length > 0 && (
        <section className="card padded stack">
          <div className="between flex-wrap gap-2">
            <h2 className="t3 row gap-2">
              <FileText className="text-primary" size={20} />
              {t('امتحانات كاملة', 'Full exams')}
            </h2>
            <span className="badge">{exams.length}</span>
          </div>
          {exams.map((exam) => {
            const course = pickCourse(data, exam.course);
            const attempt = data.attempts.find((a) => a.exam === exam.id);
            const percent = attempt ? attemptPercent(exam, attempt) : null;
            const shown =
              attempt &&
              (attempt.status === 'pending'
                ? 'pending'
                : exam.showResults === 'instant' || exam.resultsPublished
                  ? percent
                  : 'hidden');
            return (
              <div key={exam.id} className="between flex-wrap gap-3 border-t pt-3">
                <div className="row gap-3 min-w-0">
                  <span className="ico w-10 h-10">
                    <FileText size={19} />
                  </span>
                  <div className="min-w-0">
                    <b className="text-sm block truncate">{v(exam.title)}</b>
                    <p className="sub">
                      {course && v(course.title)} · {v(scopeLabel(exam, course))} · {num(exam.questions.length)}{' '}
                      {t('أسئلة', 'questions')} · {num(exam.duration)} {t('دقيقة', 'min')}
                      {examHasEssay(exam) && ` · ${t('يشمل مقالي', 'Includes essay')}`}
                    </p>
                    {exam.due && (
                      <p className="sub">
                        {t('آخر موعد للأداء:', 'Completion deadline:')} {date(exam.due)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="row gap-2 flex-wrap">
                  {shown === 'pending' && (
                    <span className="badge yellow">{t('بانتظار تصحيح المقالي', 'Essay pending')}</span>
                  )}
                  {shown === 'hidden' && (
                    <span className="badge blue">{t('بانتظار إعلان النتيجة', 'Awaiting results')}</span>
                  )}
                  {typeof shown === 'number' && (
                    <span className={cn('badge', shown >= exam.passScore ? 'green' : 'red')}>
                      {num(shown)}%
                    </span>
                  )}
                  <Button asChild size="sm" variant={attempt ? 'soft' : 'default'}>
                    <Link href={`/exam/${exam.id}`}>
                      {attempt ? t('عرض / إعادة', 'View / retake') : t('ابدأ الامتحان', 'Start exam')}
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </section>
      )}
      <div className="board-metrics">
        <Stat
          icon={TrendingUp}
          tone="blue"
          label={t('متوسط الدرجات', 'Average score')}
          value={attempted.length ? `${num(avgScore(me))}%` : '—'}
        />
        <Stat
          icon={ClipboardList}
          label={t('اختبارات مكتملة', 'Completed')}
          value={`${num(attempted.length)} / ${num(allItems.length)}`}
        />
        <Stat
          icon={CheckCircle2}
          tone="green"
          label={t('نسبة النجاح', 'Pass rate')}
          value={attempted.length ? `${num(Math.round((passed.length * 100) / attempted.length))}%` : '—'}
        />
        <Stat
          icon={Award}
          tone="yellow"
          label={t('أعلى درجة', 'Best score')}
          value={attempted.length ? `${num(best)}%` : '—'}
        />
      </div>

      <div className="tabs">
        {(
          [
            ['all', t('الكل', 'All')],
            ['todo', t('لم تُختبر', 'Not taken')],
            ['pass', t('ناجح', 'Passed')],
            ['fail', t('يحتاج مراجعة', 'Needs review')],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={cn('tab text-sm', filter === k && 'active')}
            onClick={() => setFilter(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {courses.map((c) => {
        const rows = lessons(c)
          .filter((l) => quizFor(data, c, l).length > 0)
          .filter((l) => {
            const sc = me.results[l.id]?.score;
            if (filter === 'todo') return sc === undefined;
            if (filter === 'pass') return sc !== undefined && sc >= 60;
            if (filter === 'fail') return sc !== undefined && sc < 60;
            return true;
          });
        if (!rows.length) return null;
        return (
          <section className="card padded stack" key={c.id}>
            <h2 className="t3">{v(c.title)}</h2>
            {rows.map((l) => {
              const can = hasAccess(c, l, 'student', me);
              const res = me.results[l.id];
              const score = res?.score;
              return (
                <div key={l.id} className="between flex-wrap gap-3 py-3 border-t">
                  <div className="row gap-3">
                    <span
                      className={cn('ico w-10 h-10', score === undefined ? '' : score >= 60 ? 'green' : 'red')}
                    >
                      <ClipboardList size={19} />
                    </span>
                    <div>
                      <b className="text-sm">{v(l.title)}</b>
                      <p className="sub">
                        {score !== undefined
                          ? `${t('أفضل نتيجة', 'Best')}: ${num(score)}% · ${date(res!.date)}`
                          : `${num(quizFor(data, c, l).length)} ${t('أسئلة · لم تبدأ بعد', 'questions · not started')}`}
                      </p>
                    </div>
                  </div>
                  <div className="row gap-2">
                    {score !== undefined && (
                      <span className={cn('badge', score >= 60 ? 'green' : 'red')}>
                        {score >= 60 ? t('ناجح', 'Passed') : t('أعد المحاولة', 'Retry')}
                      </span>
                    )}
                    {can ? (
                      <Button asChild variant={score === undefined ? 'default' : 'soft'} size="sm">
                        <Link href={`/quiz/${c.id}?lesson=${l.id}`}>
                          {score !== undefined
                            ? t('إعادة الاختبار', 'Try again')
                            : t('ابدأ الاختبار', 'Start quiz')}
                        </Link>
                      </Button>
                    ) : (
                      <span className="badge">
                        <LockKeyhole size={14} />
                        {t('اجتز السابق أولًا', 'Pass previous')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

export function Assignments({ courses }: { courses: Course[] }) {
  const { t, v, data, act, date, num, authUrl } = useApp();
  const params = useSearchParams();
  const [target, setTarget] = useState<{ course: string; assignment?: string; title: string } | null>(() => {
    const cid = params.get('course');
    const c = cid ? courses.find((x) => x.id === cid) : undefined;
    if (!c) return null;
    const asg = data.assignments.find(
      (a) => a.course === c.id && !data.submissions.some((s) => s.assignment === a.id),
    );
    return asg ? { course: c.id, assignment: asg.id, title: v(asg.title) } : null;
  });
  const [filter, setFilter] = useState<'all' | 'todo' | 'pending' | 'graded'>('all');
  const [file, setFile] = useState('');
  const [busy, setBusy] = useState(false);

  if (!courses.length)
    return (
      <Empty icon={FileCheck2} title={t('لا توجد واجبات بعد', 'No assignments yet')}>
        <Button asChild>
          <Link href="/courses">{t('تصفح الكورسات', 'Browse courses')}</Link>
        </Button>
      </Empty>
    );

  // Combine teacher-created assignments + default per-course practice task
  const items = [
    ...data.assignments
      .filter((a) => courses.some((c) => c.id === a.course))
      .map((a) => ({
        key: a.id,
        course: courses.find((c) => c.id === a.course)!,
        assignmentId: a.id as string | undefined,
        title: v(a.title),
        instructions: v(a.instructions),
        due: a.due as string | undefined,
        max: a.max,
        file: a.file,
        sub: data.submissions.find((s) => s.assignment === a.id),
      })),
    ...courses.map((c) => ({
      key: `default-${c.id}`,
      course: c,
      assignmentId: undefined,
      title: `${t('الواجب التطبيقي:', 'Practice task:')} ${v(c.title)}`,
      instructions: t(
        'اختر فكرة أو قانونًا من الكورس واشرحها في صفحة واحدة بمثال من حياتك، ثم أرفق صورة أو PDF.',
        'Explain one concept from this course on one page with a real-world example. Upload an image or PDF.',
      ),
      due: undefined,
      max: 100,
      file: undefined as string | undefined,
      sub: data.submissions.find((s) => s.course === c.id && !s.assignment),
    })),
  ];

  const today = dateKey();
  const graded = items.filter((i) => i.sub?.mark !== undefined);
  const pending = items.filter((i) => i.sub && i.sub.mark === undefined);
  const todo = items.filter((i) => !i.sub);
  const avg = graded.length
    ? Math.round(graded.reduce((a, b) => a + (b.sub!.mark! * 100) / b.max, 0) / graded.length)
    : 0;

  const shown = items.filter((i) => {
    if (filter === 'todo') return !i.sub;
    if (filter === 'pending') return !!i.sub && i.sub.mark === undefined;
    if (filter === 'graded') return i.sub?.mark !== undefined;
    return true;
  });

  const close = () => {
    setTarget(null);
    setFile('');
  };

  return (
    <div className="stack gap-5">
      <div className="board-metrics">
        <Stat icon={FileCheck2} label={t('مطلوب تسليمها', 'To submit')} value={num(todo.length)} />
        <Stat icon={Clock} tone="yellow" label={t('قيد التصحيح', 'Under review')} value={num(pending.length)} />
        <Stat icon={CheckCircle2} tone="green" label={t('تم التصحيح', 'Graded')} value={num(graded.length)} />
        <Stat
          icon={Award}
          tone="blue"
          label={t('متوسط الدرجات', 'Average mark')}
          value={graded.length ? `${num(avg)}%` : '—'}
        />
      </div>

      <div className="tabs">
        {(
          [
            ['all', t('الكل', 'All')],
            ['todo', t('غير مسلّمة', 'To do')],
            ['pending', t('قيد التصحيح', 'Pending')],
            ['graded', t('مصَحّحة', 'Graded')],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={cn('tab text-sm', filter === k && 'active')}
            onClick={() => setFilter(k)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {shown.length ? (
          shown.map((item) => {
            const overdue = !item.sub && item.due && item.due < today;
            return (
              <article className="card padded stack gap-3" key={item.key}>
                <div className="between flex-wrap gap-2">
                  <div>
                    <div className="row flex-wrap gap-2 mb-1">
                      <span className="badge">{v(item.course.title)}</span>
                      {item.due && (
                        <span className={cn('badge', overdue ? 'red' : 'blue')}>
                          <Clock size={13} />
                          {t('التسليم:', 'Due:')} {date(item.due)}
                        </span>
                      )}
                    </div>
                    <h2 className="t4">{item.title}</h2>
                  </div>
                  <span
                    className={cn(
                      'badge',
                      item.sub?.mark !== undefined ? 'green' : item.sub ? 'yellow' : overdue ? 'red' : '',
                    )}
                  >
                    {item.sub?.mark !== undefined
                      ? `${num(item.sub.mark)} / ${num(item.max)}`
                      : item.sub
                        ? t('قيد التصحيح', 'Under review')
                        : overdue
                          ? t('متأخر', 'Overdue')
                          : t('لم يتم التسليم', 'Not submitted')}
                  </span>
                </div>
                <p className="sub">{item.instructions}</p>
                {item.file && (
                  <Button asChild size="sm" variant="outline" className="self-start">
                    <a href={authUrl('/api/upload?id=' + item.file)} target="_blank" rel="noreferrer">
                      <FileText size={15} />
                      {t('تحميل أسئلة الواجب PDF', 'Download questions PDF')}
                    </a>
                  </Button>
                )}
                {item.sub?.feedback && (
                  <div className="p-4 bg-wash text-body rounded-xl text-sm">
                    <b className="text-primary block mb-1">{t('ملاحظات المدرس:', 'Teacher feedback:')}</b>
                    {item.sub.feedback}
                  </div>
                )}
                <div className="row flex-wrap gap-2">
                  {item.sub?.mark === undefined && (
                    <Button
                      size="sm"
                      onClick={() =>
                        setTarget({ course: item.course.id, assignment: item.assignmentId, title: item.title })
                      }
                    >
                      {item.sub ? t('تعديل التسليم', 'Replace file') : t('تسليم الواجب', 'Submit assignment')}
                    </Button>
                  )}
                  {item.sub && (
                    <>
                      <Button asChild variant="outline" size="sm">
                        <a href={authUrl('/api/upload?id=' + item.sub.file)} target="_blank" rel="noreferrer">
                          {t('عرض الحل', 'View file')}
                        </a>
                      </Button>
                      <small className="text-muted">{date(item.sub.date, true)}</small>
                    </>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <Empty icon={FileCheck2} title={t('لا توجد واجبات في هذا القسم', 'No assignments here')} />
        )}
      </div>

      <Modal open={!!target} onClose={close} title={t('تسليم الواجب', 'Submit assignment')}>
        <div className="stack">
          <b>{target?.title}</b>
          <FileUploader kind="assignment" value={file} onChange={setFile} />
          <Button
            disabled={!file || busy}
            onClick={async () => {
              if (!target) return;
              setBusy(true);
              if (await act('submit', { course: target.course, assignment: target.assignment, file })) {
                toast.success(t('تم تسليم الواجب', 'Assignment submitted'));
                close();
              }
              setBusy(false);
            }}
          >
            {t('إرسال للمدرس', 'Send to teacher')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export function MyQuestions({ courses, me }: { courses: Course[]; me: Student }) {
  const { t, v, data, date, act } = useApp();
  const [filter, setFilter] = useState<'all' | 'answered' | 'waiting'>('all');
  const [open, setOpen] = useState(false);
  const [cid, setCid] = useState(courses[0]?.id || '');
  const [lid, setLid] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  const selectedCourse = courses.find((c) => c.id === cid) || courses[0];
  const courseLessons = selectedCourse
    ? lessons(selectedCourse).filter((l) => hasAccess(selectedCourse, l, 'student', me))
    : [];
  const mine = data.posts
    .filter((p) => p.kind === 'question' && p.author === me.id)
    .filter((p) => (filter === 'answered' ? !!p.reply : filter === 'waiting' ? !p.reply : true));

  return (
    <div className="stack gap-5">
      <div className="between flex-wrap gap-3">
        <div className="tabs">
          {(
            [
              ['all', t('الكل', 'All')],
              ['answered', t('تم الرد', 'Answered')],
              ['waiting', t('بانتظار الرد', 'Waiting')],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={cn('tab text-sm', filter === k && 'active')}
              onClick={() => setFilter(k)}
            >
              {label}
            </button>
          ))}
        </div>
        {courses.length > 0 && (
          <Button onClick={() => setOpen(true)}>
            <Plus size={18} />
            {t('اسأل المدرس', 'Ask a question')}
          </Button>
        )}
      </div>

      {mine.length ? (
        mine.map((p) => {
          const c = pickCourse(data, p.course || '');
          const l = c && lessons(c).find((x) => x.id === p.lesson);
          return (
            <article key={p.id} className="card padded stack gap-3">
              <div className="between flex-wrap gap-2">
                <div className="row flex-wrap gap-2">
                  {c && <span className="badge">{v(c.title)}</span>}
                  {l && (
                    <Link
                      href={`/learn/${c!.id}?lesson=${l.id}`}
                      className="text-xs text-primary font-bold hover:underline"
                    >
                      {v(l.title)}
                    </Link>
                  )}
                </div>
                <span className={cn('badge', p.reply ? 'green' : 'yellow')}>
                  {p.reply ? t('تم الرد', 'Answered') : t('بانتظار الرد', 'Awaiting reply')}
                </span>
              </div>
              <p className="text-body break-words">{v(p.content)}</p>
              {p.reply && (
                <div className="bg-wash rounded-xl p-4 text-sm">
                  <b className="text-primary block mb-1">{v(data.site.name)}</b>
                  <p className="break-words">{p.reply}</p>
                </div>
              )}
              <span className="text-xs text-muted">{date(p.date, true)}</span>
            </article>
          );
        })
      ) : (
        <Empty icon={MessageCircleQuestion} title={t('لم تطرح أي أسئلة بعد', 'No questions asked yet')}>
          {courses.length > 0 && (
            <Button onClick={() => setOpen(true)}>{t('اطرح سؤالك الأول', 'Ask your first question')}</Button>
          )}
        </Empty>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('سؤال جديد للمدرس', 'New question')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!selectedCourse || !body.trim()) return;
            const lessonId = lid || courseLessons[0]?.id;
            if (!lessonId) return;
            setBusy(true);
            if (
              await act('post', {
                course: selectedCourse.id,
                lesson: lessonId,
                kind: 'question',
                content: body,
              })
            ) {
              toast.success(t('تم إرسال سؤالك للمدرس', 'Question sent'));
              setBody('');
              setOpen(false);
            }
            setBusy(false);
          }}
        >
          <label className="field">
            {t('الكورس', 'Course')}
            <select
              className="control"
              value={selectedCourse?.id || ''}
              onChange={(e) => {
                setCid(e.target.value);
                setLid('');
              }}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {v(c.title)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('الدرس', 'Lesson')}
            <select
              className="control"
              value={lid || courseLessons[0]?.id || ''}
              onChange={(e) => setLid(e.target.value)}
            >
              {courseLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {v(l.title)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('سؤالك', 'Your question')}
            <textarea
              className="control"
              rows={4}
              required
              minLength={2}
              maxLength={1600}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t('اكتب سؤالك بوضوح…', 'Write your question clearly…')}
            />
          </label>
          <Button disabled={busy}>
            <Send size={17} />
            {t('إرسال السؤال', 'Send question')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
