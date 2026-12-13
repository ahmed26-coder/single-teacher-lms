'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ListChecks,
  PencilLine,
  Plus,
  Search,
} from 'lucide-react';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Empty } from '../shared';
import { DataTable, Stat } from '../dashboard';
import { lessons, pickCourse, studentName, type Question } from '@/lib/model';
import { cn, exportCsv, trimSearch } from '@/lib/utils';
import { Field, Remove, SelectCourse, Tabs, useSave } from './tools';

export function Questions() {
  const { t, v, num, data, lang, date } = useApp();
  const { busy, save } = useSave();
  const [view, setView] = useState(0); // Full exams are managed independently at /teacher/exams.
  const [cid, setCid] = useState(data.courses[0]?.id || '');
  const [lesson, setLesson] = useState('');
  const [q, setQ] = useState('');
  const [type, setType] = useState(0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{ item: Question; isEdit: boolean } | null>(null);
  const [resCourse, setResCourse] = useState('');
  const [resFilter, setResFilter] = useState<'all' | 'pass' | 'fail'>('all');

  const c = pickCourse(data, cid) || data.courses[0];
  const list = data.questions.filter(
    (item) =>
      item.course === c?.id &&
      (!lesson || !item.lesson || item.lesson === lesson) &&
      trimSearch(item.prompt.ar + ' ' + item.prompt.en).includes(trimSearch(q)),
  );

  const mcqCount = data.questions.filter((x) => x.options.length > 2).length;
  const tfCount = data.questions.length - mcqCount;

  const attempts = data.students
    .flatMap((s) =>
      Object.entries(s.results).map(([lid, r]) => {
        const course = data.courses.find((x) => lessons(x).some((l) => l.id === lid));
        const l = course && lessons(course).find((x) => x.id === lid);
        return { student: s, course, lesson: l, lid, result: r };
      }),
    )
    .filter(
      (x) =>
        (!resCourse || x.course?.id === resCourse) &&
        (resFilter === 'all' || (resFilter === 'pass' ? x.result.score >= 60 : x.result.score < 60)),
    )
    .sort((a, b) => b.result.date.localeCompare(a.result.date));

  const target = (
    <div className="two-cols">
      <label className="field">
        {t('الكورس', 'Course')}
        <SelectCourse
          id={c?.id || ''}
          set={(s) => {
            setCid(s);
            setLesson('');
          }}
        />
      </label>
      <label className="field">
        {t('اختبار الدرس', 'Lesson quiz')}
        <select className="control" value={lesson} onChange={(e) => setLesson(e.target.value)}>
          <option value="">{t('كل دروس الكورس', 'All lessons in course')}</option>
          {c &&
            lessons(c).map((l) => (
              <option key={l.id} value={l.id}>
                {v(l.title)}
              </option>
            ))}
        </select>
      </label>
    </div>
  );

  const openNew = () => {
    setEditing(null);
    setType(0);
    setOpen(true);
  };
  const openEdit = (item: Question, isEdit: boolean) => {
    setEditing({ item, isEdit });
    setCid(item.course);
    setLesson(item.lesson || '');
    setType(item.options.length === 2 ? 1 : 0);
    setOpen(true);
  };

  return (
    <div className="stack gap-5">
      <div className="board-metrics">
        <Stat
          icon={ListChecks}
          label={t('إجمالي الأسئلة', 'Total questions')}
          value={num(data.questions.length)}
        />
        <Stat
          icon={ListChecks}
          tone="blue"
          label={t('اختيار متعدد', 'Multiple choice')}
          value={num(mcqCount)}
        />
        <Stat icon={CheckCircle2} tone="green" label={t('صح أو خطأ', 'True / False')} value={num(tfCount)} />
        <Stat
          icon={ClipboardCheck}
          tone="yellow"
          label={t('محاولات الطلاب', 'Attempts')}
          value={num(attempts.length)}
        />
      </div>

      <div className="between flex-wrap gap-3">
        <Tabs
          items={[t('بنك الأسئلة', 'Question bank'), t('نتائج الكويزات', 'Quiz results')]}
          selected={view}
          onSelect={setView}
        />
        {view === 0 ? (
          <Button onClick={openNew}>
            <Plus size={18} />
            {t('إضافة سؤال', 'New question')}
          </Button>
        ) : view === 1 ? (
          <Button
            variant="outline"
            size="sm"
            disabled={!attempts.length}
            onClick={() =>
              exportCsv(
                [
                  t('الطالب', 'Student'),
                  t('الكورس', 'Course'),
                  t('الدرس', 'Lesson'),
                  t('الدرجة %', 'Score %'),
                  t('التاريخ', 'Date'),
                ],
                attempts.map((a) => [
                  studentName(a.student, lang),
                  a.course ? v(a.course.title) : '',
                  a.lesson ? v(a.lesson.title) : a.lid,
                  a.result.score,
                  a.result.date.slice(0, 10),
                ]),
                'quiz-results.csv',
              )
            }
          >
            <Download size={16} />
            {t('تصدير CSV', 'Export CSV')}
          </Button>
        ) : null}
      </div>

      {view === 0 ? (
        <>
          <section className="card padded stack gap-4">
            <p className="sub">
              {t(
                'السؤال العام يظهر في كل اختبار للكورس، والسؤال المخصص يظهر في درس واحد فقط.',
                'General questions appear on every lesson quiz; specific questions appear on the chosen lesson only.',
              )}
            </p>
            {target}
            <div className="between flex-wrap gap-3">
              <label className="control row flex-1 min-w-48">
                <Search size={17} className="text-muted" />
                <input
                  type="search"
                  className="outline-none w-full"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t('ابحث في نص السؤال…', 'Search questions…')}
                />
              </label>
              <div className="row gap-3">
                <span className="badge">
                  {num(list.length)} {t('أسئلة', 'questions')}
                </span>
                {c && (
                  <Link href={`/teacher/builder?edit=${c.id}`} className="link text-sm">
                    {t('إعدادات اجتياز الاختبار', 'Gating settings')}
                  </Link>
                )}
              </div>
            </div>
          </section>

          {list.length === 0 ? (
            <Empty title={t('لا توجد أسئلة مطابقة', 'No matching questions')} />
          ) : (
            list.map((item, i) => {
              const l = c && lessons(c).find((a) => a.id === item.lesson);
              return (
                <section key={item.id} className="card padded stack gap-3">
                  <div className="between flex-wrap gap-2">
                    <span className="badge blue">{l ? v(l.title) : t('سؤال عام', 'General')}</span>
                    <div className="row flex-wrap gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(item, true)}>
                        <PencilLine size={15} />
                        {t('تعديل', 'Edit')}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => openEdit(item, false)}>
                        <Copy size={15} />
                        {t('نسخ', 'Copy')}
                      </Button>
                      <Remove id={item.id} type="questions" />
                    </div>
                  </div>
                  <b>
                    {num(i + 1)}. {v(item.prompt)}
                  </b>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {item.options.map((o, k) => (
                      <span
                        key={k}
                        className={
                          'row p-3 rounded-xl text-sm ' + (k === item.correct ? 'green font-bold' : 'bg-panel')
                        }
                      >
                        {k === item.correct && <CheckCircle2 size={17} />}
                        {v(o)}
                      </span>
                    ))}
                  </div>
                  <p className="sub">{v(item.feedback)}</p>
                </section>
              );
            })
          )}
        </>
      ) : (
        <section className="card padded stack gap-4">
          <div className="flex flex-wrap gap-3">
            <div className="w-full sm:w-64">
              <SelectCourse id={resCourse} set={setResCourse} all />
            </div>
            <div className="tabs">
              {(
                [
                  ['all', t('الكل', 'All')],
                  ['pass', t('ناجح', 'Passed')],
                  ['fail', t('راسب', 'Failed')],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={cn('tab text-sm', resFilter === k && 'active')}
                  onClick={() => setResFilter(k)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {attempts.length ? (
            <DataTable
              head={[
                t('الطالب', 'Student'),
                t('الكورس', 'Course'),
                t('الدرس', 'Lesson'),
                t('الدرجة', 'Score'),
                t('التاريخ', 'Date'),
              ]}
            >
              {attempts.map((a) => (
                <tr key={`${a.student.id}-${a.lid}`}>
                  <td className="font-bold">{studentName(a.student, lang)}</td>
                  <td>{a.course ? v(a.course.title) : '—'}</td>
                  <td>{a.lesson ? v(a.lesson.title) : a.lid}</td>
                  <td>
                    <span className={cn('badge', a.result.score >= 60 ? 'green' : 'red')}>
                      {num(a.result.score)}%
                    </span>
                  </td>
                  <td>{date(a.result.date, true)}</td>
                </tr>
              ))}
            </DataTable>
          ) : (
            <Empty title={t('لا توجد نتائج مطابقة', 'No matching results')} />
          )}
        </section>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing?.isEdit
            ? t('تعديل السؤال', 'Edit question')
            : editing
              ? t('نسخ السؤال لاختبار', 'Copy question')
              : t('إضافة سؤال جديد', 'Add question')
        }
        className="max-w-[650px] !w-[94vw]"
        sheet
      >
        <form
          key={`${editing?.item.id || 'new'}-${editing?.isEdit ? 'e' : 'c'}-${type}`}
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const options = type ? [t('صح', 'True'), t('خطأ', 'False')] : f.getAll('option').filter(Boolean);
            const correct = Number(f.get('correct'));
            if (correct >= options.length) return;
            if (
              await save('question', {
                id: editing?.isEdit ? editing.item.id : undefined,
                course: c.id,
                lesson,
                prompt: f.get('prompt'),
                options,
                correct,
                feedback: f.get('feedback'),
              })
            )
              setOpen(false);
          }}
        >
          {target}
          <Tabs
            items={[t('اختيار متعدد', 'Multiple choice'), t('صح أو خطأ', 'True or false')]}
            selected={type}
            onSelect={setType}
          />
          <Field
            label={t('نص السؤال', 'Question')}
            name="prompt"
            max={500}
            defaultValue={editing ? v(editing.item.prompt) : ''}
          />
          <p className="sub">{t('حدد الدائرة بجوار الإجابة الصحيحة.', 'Select the correct answer.')}</p>
          <div className="stack gap-2">
            {Array.from(
              {
                length: type ? 2 : editing && editing.item.options.length > 2 ? editing.item.options.length : 4,
              },
              (_, i) => (
                <label key={i} className="row min-h-11">
                  <input
                    className="size-5"
                    name="correct"
                    type="radio"
                    defaultChecked={i === (editing?.item.correct ?? 0)}
                    required
                    value={i}
                  />
                  {type ? (
                    i === 0 ? (
                      t('صح', 'True')
                    ) : (
                      t('خطأ', 'False')
                    )
                  ) : (
                    <input
                      name="option"
                      className="control flex-1"
                      maxLength={280}
                      placeholder={`${t('الخيار', 'Option')} ${num(i + 1)}`}
                      required
                      defaultValue={editing?.item.options[i] ? v(editing.item.options[i]) : ''}
                    />
                  )}
                </label>
              ),
            )}
          </div>
          <label className="field">
            {t('تفسير الإجابة', 'Explanation')}
            <textarea
              required
              className="control"
              rows={3}
              maxLength={1200}
              defaultValue={editing ? v(editing.item.feedback) : ''}
              name="feedback"
            />
          </label>
          <Button disabled={busy}>
            {editing?.isEdit ? t('حفظ التعديلات', 'Save changes') : t('إضافة للاختبار', 'Add to quiz')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
