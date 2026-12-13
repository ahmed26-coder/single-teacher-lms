'use client';
import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileText,
  ListChecks,
  Megaphone,
  PenLine,
  PlayCircle,
  Plus,
  Trash2,
  UsersRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Empty } from '../shared';
import { DataTable, Stat } from '../dashboard';
import { Confirm, Field, Remove, SelectCourse, Tabs, useSave } from './tools';
import {
  attemptPercent,
  examHasEssay,
  examPoints,
  lessons,
  pickCourse,
  scopeLabel,
  studentName,
  type Exam,
  type ExamAttempt,
} from '@/lib/model';
import { cn } from '@/lib/utils';

type Draft = {
  type: 'mcq' | 'tf' | 'essay';
  prompt: string;
  options: string[];
  correct: number;
  modelAnswer: string;
  points: number;
};
const emptyQ = (type: 'mcq' | 'tf' | 'essay'): Draft => ({
  type,
  prompt: '',
  options: type === 'tf' ? ['صح', 'خطأ'] : type === 'mcq' ? ['', '', '', ''] : [],
  correct: 0,
  modelAnswer: '',
  points: type === 'essay' ? 10 : 5,
});

export function Exams() {
  const { t, v, data, num, date, lang } = useApp();
  const { save, busy } = useSave();
  const [view, setView] = useState(0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [courseId, setCourseId] = useState(data.courses[0]?.id || '');
  const [scopeKind, setScopeKind] = useState<'lesson' | 'unit' | 'all'>('all');
  const [scopeLesson, setScopeLesson] = useState('');
  const [scopeUnit, setScopeUnit] = useState(1);
  const [title, setTitle] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [instructions, setInstructions] = useState('');
  const [duration, setDuration] = useState(20);
  const [passScore, setPassScore] = useState(60);
  const [showResults, setShowResults] = useState<'instant' | 'after_publish'>('instant');
  const [published, setPublished] = useState(true);
  const [due, setDue] = useState('');
  const [questions, setQuestions] = useState<Draft[]>([emptyQ('mcq')]);
  const [gradeId, setGradeId] = useState('');

  const course = pickCourse(data, courseId);
  const attempts = data.attempts;
  const pending = attempts.filter((a) => a.status === 'pending');
  const currentAttempt = attempts.find((a) => a.id === gradeId);
  const currentExam = data.exams.find((e) => e.id === currentAttempt?.exam);
  const essayIndexes = currentExam
    ? currentExam.questions.map((q, i) => ({ q, i })).filter((x) => x.q.type === 'essay')
    : [];
  const [marks, setMarks] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');

  const openNew = (exam?: Exam) => {
    setEditing(exam || null);
    setCourseId(exam?.course || data.courses[0]?.id || '');
    setScopeKind(exam?.scope.kind || 'all');
    setScopeLesson(exam?.scope.lesson || '');
    setScopeUnit(exam?.scope.unit || 1);
    setTitle(exam?.title.ar || '');
    setTitleEn(exam?.title.en || '');
    setInstructions(exam?.instructions.ar || '');
    setDuration(exam?.duration || 20);
    setPassScore(exam?.passScore || 60);
    setShowResults(exam?.showResults || 'instant');
    setPublished(exam?.published ?? true);
    setDue(exam?.due || '');
    setQuestions(
      exam
        ? exam.questions.map((q) => ({
            type: q.type,
            prompt: q.prompt.ar,
            options: q.options.map((o) => o.ar),
            correct: q.correct,
            modelAnswer: q.modelAnswer?.ar || '',
            points: q.points,
          }))
        : [emptyQ('mcq')],
    );
    setOpen(true);
  };

  const patchQ = (i: number, part: Partial<Draft>) =>
    setQuestions((old) => old.map((q, k) => (k === i ? { ...q, ...part } : q)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questions.length) return;
    if (questions.some((q) => !q.prompt.trim())) {
      toast.error(t('اكتب نص كل سؤال', 'Fill in every question'));
      return;
    }
    if (questions.some((q) => q.type === 'mcq' && q.options.filter((o) => o.trim()).length < 2)) {
      toast.error(t('كل سؤال اختيار يحتاج خيارين على الأقل', 'MCQ needs at least two options'));
      return;
    }
    const ok = await save(
      'exam',
      {
        id: editing?.id,
        course: courseId,
        title,
        titleEn: titleEn.trim() || title,
        instructions,
        scopeKind,
        lesson: scopeLesson || undefined,
        unit: scopeUnit,
        duration,
        passScore,
        showResults,
        due: due || undefined,
        resultsPublished: editing?.resultsPublished ?? showResults === 'instant',
        published,
        questions: questions.map((q) => ({
          type: q.type,
          prompt: q.prompt,
          options: q.type === 'tf' ? ['صح', 'خطأ'] : q.options.filter((o) => o.trim()),
          correct: q.type === 'essay' ? -1 : q.correct,
          modelAnswer: q.modelAnswer || undefined,
          points: q.points,
        })),
      },
      editing ? t('تم تحديث الامتحان', 'Exam updated') : t('تم إنشاء الامتحان', 'Exam created'),
    );
    if (ok) setOpen(false);
  };

  return (
    <div className="stack gap-5">
      <div className="card p-4 text-sm text-muted">
        {t(
          'أنشئ امتحانًا كاملًا يجمع الاختيار وصح/خطأ والمقالي، وحدد النطاق ومواعيد الأداء وسياسة إعلان النتائج من هنا.',
          'Create complete mixed-question exams here. Set scope, completion dates and result-release policy independently from the question bank.',
        )}
      </div>
      <div className="board-metrics">
        <Stat icon={FileText} label={t('إجمالي الامتحانات', 'Total exams')} value={num(data.exams.length)} />
        <Stat
          icon={CheckCircle2}
          tone="green"
          label={t('منشورة للطلاب', 'Published')}
          value={num(data.exams.filter((e) => e.published).length)}
        />
        <Stat
          icon={Clock}
          tone="yellow"
          label={t('بانتظار تصحيح المقالي', 'Essays to grade')}
          value={num(
            pending.filter((a) =>
              examHasEssay(data.exams.find((e) => e.id === a.exam) || ({ questions: [] } as unknown as Exam)),
            ).length,
          )}
        />
        <Stat
          icon={UsersRound}
          tone="blue"
          label={t('محاولات الطلاب', 'Student attempts')}
          value={num(attempts.length)}
        />
      </div>

      <div className="between flex-wrap gap-3">
        <div className="tabs">
          {(
            <button
              type="button"
              className={cn('tab text-sm', view === 0 && 'active')}
              onClick={() => setView(0)}
            >
              {t('الامتحانات', 'Exams')}
            </button>
          )}
          <button
            type="button"
            className={cn('tab text-sm', view === 1 && 'active')}
            onClick={() => setView(1)}
          >
            {t('تصحيح المقالي', 'Essay grading')}
          </button>
        </div>
        {(
          <Button onClick={() => openNew()}>
            <Plus size={17} />
            {t('امتحان جديد', 'New exam')}
          </Button>
        )}
      </div>

      {view === 0 ? (
        data.exams.length ? (
          data.exams.map((exam) => {
            const c = pickCourse(data, exam.course);
            const list = attempts.filter((a) => a.exam === exam.id);
            const essay = examHasEssay(exam);
            return (
              <section className="card padded stack gap-3" key={exam.id}>
                <div className="between flex-wrap gap-2">
                  <div className="min-w-0">
                    <div className="row flex-wrap gap-1.5 mb-1">
                      <span className={cn('badge', exam.published ? 'green' : 'yellow')}>
                        {exam.published ? t('منشور', 'Published') : t('مسودة', 'Draft')}
                      </span>
                      <span className="badge blue">{v(scopeLabel(exam, c))}</span>
                      <span className="badge">
                        <Clock size={13} />
                        {num(exam.duration)} {t('دقيقة', 'min')}
                      </span>
                      <span className="badge">
                        {num(exam.questions.length)} {t('أسئلة', 'questions')}
                      </span>
                      <span className="badge">
                        {num(examPoints(exam))} {t('درجة', 'pts')}
                      </span>
                      {essay && <span className="badge yellow">{t('يشمل مقالي', 'Has essay')}</span>}
                      <span className={cn('badge', exam.resultsPublished ? 'green' : 'red')}>
                        {exam.resultsPublished
                          ? t('النتائج معلنة', 'Results announced')
                          : t('النتائج محجوبة', 'Results hidden')}
                      </span>
                    </div>
                    <h3 className="t4">{v(exam.title)}</h3>
                    {exam.due && (
                      <p className="sub mt-1">
                        {t('آخر موعد للأداء:', 'Completion deadline:')} {date(exam.due)}
                      </p>
                    )}
                    <p className="sub">
                      {c ? v(c.title) : exam.course} · {num(list.length)} {t('محاولة', 'attempts')}
                    </p>
                  </div>
                </div>
                <div className="row flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => openNew(exam)}>
                    <PenLine size={15} />
                    {t('تعديل', 'Edit')}
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    disabled={busy}
                    onClick={() =>
                      void save(
                        'examPublish',
                        { id: exam.id },
                        exam.published
                          ? t('تم إخفاء الامتحان', 'Exam unpublished')
                          : t('تم نشر الامتحان', 'Exam published'),
                      )
                    }
                  >
                    {exam.published ? t('إلغاء النشر', 'Unpublish') : t('نشر للطلاب', 'Publish')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      void save(
                        'examPublish',
                        { id: exam.id, target: 'results' },
                        exam.resultsPublished
                          ? t('تم حجب النتائج', 'Results hidden')
                          : t('تم إعلان النتائج', 'Results announced'),
                      )
                    }
                  >
                    <Megaphone size={15} />
                    {exam.resultsPublished
                      ? t('حجب النتائج', 'Hide results')
                      : t('إعلان النتائج', 'Announce results')}
                  </Button>
                  <Remove type="exams" id={exam.id} />
                </div>
              </section>
            );
          })
        ) : (
          <Empty icon={FileText} title={t('لم تنشئ أي امتحان بعد', 'No exams yet')}>
            <Button onClick={() => openNew()}>{t('أنشئ أول امتحان', 'Create your first exam')}</Button>
          </Empty>
        )
      ) : pending.length ? (
        pending.map((a) => {
          const exam = data.exams.find((e) => e.id === a.exam);
          const student = data.students.find((s) => s.id === a.student);
          if (!exam) return null;
          return (
            <section key={a.id} className="card padded stack gap-2">
              <div className="between flex-wrap gap-2">
                <div>
                  <b>{student && studentName(student, lang)}</b>
                  <p className="sub">
                    {v(exam.title)} · {date(a.date, true)}
                  </p>
                </div>
                <span className="badge yellow">{t('بانتظار تصحيح المقالي', 'Essay pending')}</span>
              </div>
              <Button
                size="sm"
                className="self-start"
                onClick={() => {
                  setGradeId(a.id);
                  const ex = data.exams.find((e) => e.id === a.exam);
                  setMarks(
                    (ex?.questions.filter((q) => q.type === 'essay') || []).map((_, i) =>
                      a.essayMarks?.[i] !== undefined ? String(a.essayMarks[i]) : '',
                    ),
                  );
                  setFeedback(a.feedback || '');
                }}
              >
                <PenLine size={15} />
                {t('تصحيح المقالي وإعلان النتيجة', 'Grade essays & publish result')}
              </Button>
            </section>
          );
        })
      ) : (
        <Empty
          icon={Award}
          title={t('لا توجد إجابات مقالية بانتظار التصحيح', 'No essays waiting for grading')}
        />
      )}

      {/* Exam builder */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('تعديل الامتحان', 'Edit exam') : t('إنشاء امتحان جديد', 'Create a new exam')}
        className="max-w-[860px] !w-[95vw]"
        sheet
      >
        <form className="stack gap-4" onSubmit={submit}>
          <div className="two-cols">
            <label className="field">
              {t('العنوان بالعربية', 'Title (Arabic)')}
              <input
                className="control"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field">
              {t('العنوان بالإنجليزية', 'Title (English)')}
              <input
                className="control"
                dir="ltr"
                maxLength={140}
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder={title}
              />
            </label>
          </div>
          <label className="field">
            {t('تعليمات الامتحان', 'Instructions')}
            <textarea
              className="control"
              rows={2}
              maxLength={900}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </label>
          <div className="two-cols">
            <label className="field">
              {t('الكورس', 'Course')}
              <SelectCourse
                id={courseId}
                set={(id) => {
                  setCourseId(id);
                  setScopeLesson('');
                }}
              />
            </label>
            <label className="field">
              {t('نطاق الامتحان', 'Exam scope')}
              <select
                className="control"
                value={scopeKind}
                onChange={(e) => setScopeKind(e.target.value as 'lesson' | 'unit' | 'all')}
              >
                <option value="all">{t('المنهج كامل', 'Full curriculum')}</option>
                <option value="unit">{t('وحدة محددة', 'Specific unit')}</option>
                <option value="lesson">{t('درس محدد', 'Specific lesson')}</option>
              </select>
            </label>
          </div>
          {scopeKind !== 'all' && (
            <div className="two-cols">
              {scopeKind === 'unit' ? (
                <label className="field">
                  {t('رقم الوحدة', 'Unit number')}
                  <select className="control" value={scopeUnit} onChange={(e) => setScopeUnit(+e.target.value)}>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {t('الوحدة', 'Unit')} {num(n)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="field">
                  {t('الدرس', 'Lesson')}
                  <select
                    className="control"
                    required
                    value={scopeLesson}
                    onChange={(e) => setScopeLesson(e.target.value)}
                  >
                    <option value="">{t('اختر الدرس', 'Select lesson')}</option>
                    {course &&
                      lessons(course).map((l) => (
                        <option key={l.id} value={l.id}>
                          {v(l.title)}
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="field">
              {t('المدة (دقيقة)', 'Duration (min)')}
              <input
                className="control"
                type="number"
                required
                min={1}
                max={240}
                value={duration}
                onChange={(e) => setDuration(+e.target.value)}
              />
            </label>
            <label className="field">
              {t('درجة النجاح %', 'Pass %')}
              <input
                className="control"
                type="number"
                required
                min={1}
                max={100}
                value={passScore}
                onChange={(e) => setPassScore(+e.target.value)}
              />
            </label>
            <label className="field">
              {t('إعلان النتيجة', 'Result visibility')}
              <select
                className="control"
                value={showResults}
                onChange={(e) => setShowResults(e.target.value as 'instant' | 'after_publish')}
              >
                <option value="instant">{t('فوري بعد التسليم', 'Instant after submit')}</option>
                <option value="after_publish">{t('بعد إعلان المعلم', 'After teacher publishes')}</option>
              </select>
            </label>
            <label className="check self-end">
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
              {t('نشر للطلاب', 'Publish')}
            </label>
          </div>

          <label className="field">
            {t('آخر موعد للأداء (اختياري)', 'Completion deadline (optional)')}
            <input className="control" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
            <small className="text-muted font-normal">
              {t(
                'يظهر لولي الأمر كاختبار متأخر عند تجاوز هذا اليوم دون أداء. اتركه فارغًا للاختبارات المفتوحة.',
                'The parent sees an overdue alert if this day passes without an attempt. Leave blank for open-ended exams.',
              )}
            </small>
          </label>

          <div className="between flex-wrap gap-2 border-t pt-3">
            <b className="text-sm">
              {t('أسئلة الامتحان', 'Exam questions')} ({num(questions.length)})
            </b>
            <div className="row flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="soft"
                onClick={() => setQuestions((q) => [...q, emptyQ('mcq')])}
              >
                + {t('اختيار متعدد', 'MCQ')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="soft"
                onClick={() => setQuestions((q) => [...q, emptyQ('tf')])}
              >
                + {t('صح/خطأ', 'True/False')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="soft"
                onClick={() => setQuestions((q) => [...q, emptyQ('essay')])}
              >
                + {t('مقالي', 'Essay')}
              </Button>
            </div>
          </div>

          {questions.map((q, i) => (
            <div key={i} className="card p-3 stack gap-2 bg-panel">
              <div className="between flex-wrap gap-2">
                <span className="badge">
                  {num(i + 1)} ·{' '}
                  {q.type === 'mcq'
                    ? t('اختيار متعدد', 'MCQ')
                    : q.type === 'tf'
                      ? t('صح/خطأ', 'True/False')
                      : t('مقالي', 'Essay')}
                </span>
                <div className="row gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    className="control w-20 min-h-9 py-1 text-sm"
                    value={q.points}
                    onChange={(e) => patchQ(i, { points: +e.target.value })}
                    aria-label={t('درجة السؤال', 'Points')}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-danger"
                    disabled={questions.length <= 1}
                    onClick={() => setQuestions((old) => old.filter((_, k) => k !== i))}
                    aria-label={t('حذف السؤال', 'Delete question')}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
              <textarea
                className="control"
                rows={2}
                required
                maxLength={600}
                placeholder={t('نص السؤال…', 'Question prompt…')}
                value={q.prompt}
                onChange={(e) => patchQ(i, { prompt: e.target.value })}
              />
              {q.type === 'mcq' && (
                <div className="stack gap-1.5">
                  {q.options.map((o, k) => (
                    <label key={k} className="row gap-2">
                      <input
                        type="radio"
                        name={`correct-${i}`}
                        checked={q.correct === k}
                        onChange={() => patchQ(i, { correct: k })}
                        aria-label={t('الإجابة الصحيحة', 'Correct answer')}
                      />
                      <input
                        className="control flex-1"
                        maxLength={220}
                        value={o}
                        placeholder={`${t('الخيار', 'Option')} ${num(k + 1)}`}
                        onChange={(e) =>
                          patchQ(i, { options: q.options.map((x, j) => (j === k ? e.target.value : x)) })
                        }
                      />
                    </label>
                  ))}
                </div>
              )}
              {q.type === 'tf' && (
                <div className="row gap-4">
                  {[
                    ['صح', 'True'],
                    ['خطأ', 'False'],
                  ].map(([ar, en], k) => (
                    <label key={k} className="check">
                      <input
                        type="radio"
                        name={`correct-${i}`}
                        checked={q.correct === k}
                        onChange={() => patchQ(i, { correct: k })}
                      />
                      {t(ar, en)}
                    </label>
                  ))}
                </div>
              )}
              {q.type === 'essay' && (
                <label className="field">
                  {t('الإجابة النموذجية (للمصحح)', 'Model answer (for grader)')}
                  <textarea
                    className="control"
                    rows={2}
                    maxLength={1500}
                    value={q.modelAnswer}
                    onChange={(e) => patchQ(i, { modelAnswer: e.target.value })}
                  />
                </label>
              )}
            </div>
          ))}

          <div className="between flex-wrap gap-2 border-t pt-3">
            <p className="sub">
              {num(questions.reduce((s, q) => s + q.points, 0))} {t('درجة إجمالية', 'total points')}
            </p>
            <Button disabled={busy}>
              {editing ? t('حفظ التعديلات', 'Save changes') : t('إنشاء الامتحان', 'Create exam')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Essay grading */}
      <Modal
        open={!!currentAttempt}
        onClose={() => setGradeId('')}
        title={t('تصحيح الإجابات المقالية', 'Grade essay answers')}
        className="max-w-[700px] !w-[94vw]"
      >
        {currentAttempt && currentExam && (
          <form
            className="stack gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await save(
                'gradeExam',
                { id: currentAttempt.id, marks: marks.map((m) => Number(m) || 0), feedback },
                t('تم التصحيح وإعلان النتيجة', 'Graded & results published'),
              );
              if (ok) setGradeId('');
            }}
          >
            <p className="sub">
              {t('الدرجة التلقائية للموضوعي:', 'Auto score for objective part:')}{' '}
              <b>{num(currentAttempt.autoScore)}</b>
            </p>
            {essayIndexes.map(({ q, i }, k) => (
              <div key={q.id} className="stack gap-1.5 border-t pt-2">
                <b className="text-sm">{v(q.prompt)}</b>
                <p className="bg-wash rounded-xl p-3 text-sm whitespace-pre-wrap">
                  {String(currentAttempt.answers[i] || t('بدون إجابة', 'No answer'))}
                </p>
                {q.modelAnswer && (
                  <p className="sub">
                    {t('النموذج:', 'Model:')} {v(q.modelAnswer)}
                  </p>
                )}
                <label className="field">
                  {t('الدرجة', 'Marks')} ({num(q.points)})
                  <input
                    className="control"
                    type="number"
                    min={0}
                    max={q.points}
                    required
                    value={marks[k] ?? ''}
                    onChange={(e) =>
                      setMarks((old) => {
                        const next = [...old];
                        next[k] = e.target.value;
                        return next;
                      })
                    }
                  />
                </label>
              </div>
            ))}
            <label className="field">
              {t('ملاحظات للطالب', 'Feedback')}
              <textarea
                className="control"
                rows={2}
                maxLength={1200}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </label>
            <Button disabled={busy}>{t('حفظ وإعلان النتيجة', 'Save & publish result')}</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
