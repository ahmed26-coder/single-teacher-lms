'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Check,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Heart,
  NotebookPen,
  PlayCircle,
  Plus,
  Search,
  Target,
  Trash2,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { CourseCard, Empty, Progress } from '../shared';
import { ActivityHeatmap, BoardHeading } from '../dashboard';
import { hasAccess, lessons, progress, type Course, type Student } from '@/lib/model';
import { cn, download, trimSearch } from '@/lib/utils';

export function MyCourses({ list, me, favorite = false }: { list: Course[]; me: Student; favorite?: boolean }) {
  const { t, data, num } = useApp();
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [q, setQ] = useState('');
  const filtered = list.filter((c) => {
    const p = progress(c, me);
    if (!favorite && filter === 'active' && p === 100) return false;
    if (!favorite && filter === 'done' && p < 100) return false;
    return trimSearch(c.title.ar + ' ' + c.title.en).includes(trimSearch(q));
  });
  const totalLessons = list.reduce((s, c) => s + lessons(c).length, 0);
  const doneLessons = list.reduce((s, c) => s + lessons(c).filter((l) => me.done.includes(l.id)).length, 0);
  const overall = totalLessons ? Math.round((doneLessons * 100) / totalLessons) : 0;
  const recommended = !favorite
    ? data.courses.filter((c) => c.published && !me.courses.includes(c.id)).slice(0, 3)
    : [];

  if (!list.length)
    return (
      <Empty
        icon={favorite ? Heart : BookOpen}
        title={
          favorite
            ? t('لا توجد كورسات في المفضلة بعد', 'No favorites yet')
            : t('لم تشترك في أي كورس بعد', 'No courses yet')
        }
      >
        <div className="row flex-wrap justify-center">
          <Button asChild>
            <Link href="/courses">{t('اكتشف الكورسات', 'Explore courses')}</Link>
          </Button>
          {!favorite && (
            <Button asChild variant="soft">
              <Link href="/student/wallet">{t('تفعيل كود سنتر', 'Redeem code')}</Link>
            </Button>
          )}
        </div>
      </Empty>
    );

  return (
    <div className="stack gap-6">
      {!favorite && (
        <section className="card padded stack gap-3">
          <div className="between flex-wrap gap-2">
            <div>
              <b className="text-sm">{t('إجمالي تقدّمك في الكورسات', 'Overall learning progress')}</b>
              <p className="sub">
                {num(doneLessons)} {t('من', 'of')} {num(totalLessons)} {t('درسًا في', 'lessons across')}{' '}
                {num(list.length)} {t('كورسات', 'courses')}
              </p>
            </div>
            <b className="text-2xl text-primary">{num(overall)}%</b>
          </div>
          <Progress value={overall} />
        </section>
      )}

      <div className="between flex-wrap gap-3">
        {!favorite ? (
          <div className="tabs">
            {(
              [
                ['all', t('الكل', 'All')],
                ['active', t('قيد التعلّم', 'In progress')],
                ['done', t('مكتملة', 'Completed')],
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
        ) : (
          <span className="sub">
            {num(list.length)} {t('كورس محفوظ', 'saved courses')}
          </span>
        )}
        <label className="control row max-w-full sm:max-w-72">
          <Search size={18} className="text-muted" />
          <input
            type="search"
            className="outline-none w-full"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('ابحث في كورساتك…', 'Search your courses…')}
          />
        </label>
      </div>

      {filtered.length ? (
        <div className="grid-cards">
          {filtered.map((c) => (
            <CourseCard key={c.id} course={c} learning={!favorite} />
          ))}
        </div>
      ) : (
        <Empty icon={BookOpen} title={t('لا توجد كورسات مطابقة', 'No matching courses')} />
      )}

      {recommended.length > 0 && (
        <section className="stack gap-4 pt-4 border-t">
          <BoardHeading title={t('كورسات مقترحة لك', 'Recommended for you')} href="/courses" />
          <div className="grid-cards">
            {recommended.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function SchedulePlanner({ me }: { me: Student }) {
  const { t, v, data, date, num, act } = useApp();
  const [now] = useState(() => Date.now());
  const [taskText, setTaskText] = useState('');
  const [taskDue, setTaskDue] = useState('');
  const [goal, setGoal] = useState(me.goal);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [busy, setBusy] = useState(false);

  const upcoming = data.events.filter((e) => new Date(e.date).getTime() > now);
  const past = data.events.filter((e) => new Date(e.date).getTime() <= now).reverse();
  const shown = tab === 'upcoming' ? upcoming : past;

  return (
    <div className="board-split">
      <div className="stack gap-5">
        {/* Live Classes */}
        <section className="card padded stack">
          <div className="between flex-wrap gap-2">
            <h2 className="t3 row gap-2">
              <Video className="text-primary" size={21} />
              {t('الحصص المباشرة', 'Live classes')}
            </h2>
            <div className="tabs">
              <button
                type="button"
                className={cn('tab text-sm', tab === 'upcoming' && 'active')}
                onClick={() => setTab('upcoming')}
              >
                {t('القادمة', 'Upcoming')} ({num(upcoming.length)})
              </button>
              <button
                type="button"
                className={cn('tab text-sm', tab === 'past' && 'active')}
                onClick={() => setTab('past')}
              >
                {t('المسجّلة والسابقة', 'Past & replays')} ({num(past.length)})
              </button>
            </div>
          </div>
          {shown.length ? (
            shown.map((e) => (
              <article key={e.id} className="stack gap-3 border-t pt-4">
                <div className="between flex-wrap gap-3">
                  <div className="row gap-3">
                    <span className={cn('ico', tab === 'upcoming' ? 'blue' : 'green')}>
                      <CalendarClock size={21} />
                    </span>
                    <div>
                      <b className="text-[15px]">{v(e.title)}</b>
                      <p className="sub">
                        {date(e.date, true)}
                        {e.duration ? ` · ${num(e.duration)} ${t('دقيقة', 'min')}` : ''}
                      </p>
                    </div>
                  </div>
                  {tab === 'upcoming' ? (
                    <Button size="sm" asChild>
                      <a href={e.url} target="_blank" rel="noreferrer">
                        <Video size={16} />
                        {t('انضمام للحصة', 'Join class')}
                      </a>
                    </Button>
                  ) : e.recording ? (
                    <Button size="sm" variant="soft" asChild>
                      <a href={e.recording} target="_blank" rel="noreferrer">
                        <PlayCircle size={16} />
                        {t('مشاهدة التسجيل', 'Watch replay')}
                      </a>
                    </Button>
                  ) : (
                    <span className="badge">{t('انتهت', 'Ended')}</span>
                  )}
                </div>
                {e.description && <p className="sub">{v(e.description)}</p>}
              </article>
            ))
          ) : (
            <Empty
              icon={CalendarClock}
              title={
                tab === 'upcoming'
                  ? t('لا توجد حصص قادمة حاليًا', 'No upcoming sessions')
                  : t('لا توجد حصص سابقة بعد', 'No past sessions yet')
              }
            />
          )}
        </section>

        {/* Personal Study Planner */}
        <section className="card padded stack gap-4">
          <div className="between flex-wrap">
            <h2 className="t3 row gap-2">
              <Check className="text-primary" size={21} />
              {t('خطة مذاكرتي ومهامي', 'My study planner')}
            </h2>
            <span className="badge">
              {num(me.tasks.filter((x) => x.done).length)} / {num(me.tasks.length)} {t('مكتملة', 'done')}
            </span>
          </div>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!taskText.trim() || busy) return;
              setBusy(true);
              if (await act('task', { op: 'add', text: taskText.trim(), due: taskDue || undefined })) {
                setTaskText('');
                setTaskDue('');
                toast.success(t('أُضيفت المهمة', 'Task added'));
              }
              setBusy(false);
            }}
          >
            <input
              className="control flex-1 min-w-44"
              required
              maxLength={180}
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              placeholder={t('أضف مهمة مذاكرة (مثال: حل ٥ مسائل)…', 'Add a study task…')}
            />
            <input
              className="control w-auto"
              type="date"
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
              aria-label={t('تاريخ الإنجاز', 'Due date')}
            />
            <Button disabled={busy}>
              <Plus size={18} />
              {t('إضافة', 'Add')}
            </Button>
          </form>
          {me.tasks.length ? (
            <div className="stack gap-2">
              {me.tasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    'between gap-3 p-3 rounded-xl border',
                    task.done ? 'bg-panel opacity-70' : 'bg-background',
                  )}
                >
                  <label className="row gap-3 flex-1 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={task.done}
                      className="size-4 shrink-0"
                      onChange={() => void act('task', { op: 'toggle', id: task.id })}
                    />
                    <span className={cn('text-sm font-semibold break-words', task.done && 'line-through')}>
                      {task.text}
                    </span>
                  </label>
                  <div className="row shrink-0 gap-1">
                    {task.due && (
                      <span className="text-xs text-muted row gap-1">
                        <Clock size={13} />
                        {date(task.due)}
                      </span>
                    )}
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-danger"
                      aria-label={t('حذف', 'Delete')}
                      onClick={() => void act('task', { op: 'remove', id: task.id })}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="sub">{t('لا توجد مهام بعد. ابدأ بتنظيم يومك الدراسي!', 'No tasks yet. Plan your day!')}</p>
          )}
        </section>
      </div>

      <div className="stack gap-5">
        {/* Weekly Goal Setter */}
        <section className="card padded stack gap-4">
          <h2 className="t3 row gap-2">
            <Target className="text-primary" size={20} />
            {t('الهدف الأسبوعي', 'Weekly study goal')}
          </h2>
          <p className="sub">
            {t(
              'حدد عدد الأيام التي تريد المذاكرة فيها كل أسبوع لتحافظ على سلسلة نشاطك.',
              'Set how many days per week you want to study to keep your streak alive.',
            )}
          </p>
          <div className="row gap-3">
            <input
              type="range"
              min={1}
              max={7}
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="flex-1"
            />
            <b className="text-primary text-lg w-16 text-center">
              {num(goal)} {t('أيام', 'd')}
            </b>
          </div>
          <Button
            variant="soft"
            disabled={goal === me.goal || busy}
            onClick={async () => {
              setBusy(true);
              if (await act('goal', { goal })) toast.success(t('تم حفظ هدفك الأسبوعي', 'Weekly goal saved'));
              setBusy(false);
            }}
          >
            {t('حفظ الهدف', 'Save goal')}
          </Button>
        </section>

        {/* Attendance Heatmap */}
        <section className="card padded stack gap-4">
          <div className="between">
            <h2 className="t3">{t('سجل الحضور والنشاط', 'Attendance log')}</h2>
            <span className="badge green">
              {num(me.days.length)} {t('يوم', 'days')}
            </span>
          </div>
          <ActivityHeatmap days={me.days} count={28} />
        </section>
      </div>
    </div>
  );
}

export function PdfLibrary({ courses, me }: { courses: Course[]; me: Student }) {
  const { t, v, num, authUrl } = useApp();
  const [cid, setCid] = useState('');
  const [q, setQ] = useState('');
  if (!courses.length)
    return (
      <Empty icon={FolderOpen} title={t('اشترك في كورس للوصول إلى مكتبة المذكرات', 'Enroll to access PDF notes')}>
        <Button asChild>
          <Link href="/courses">{t('تصفح الكورسات', 'Browse courses')}</Link>
        </Button>
      </Empty>
    );
  const items = courses
    .filter((c) => !cid || c.id === cid)
    .flatMap((c) =>
      lessons(c)
        .filter((l) => hasAccess(c, l, 'student', me))
        .map((l) => ({
          course: c,
          lesson: l,
          hasPdf:
            !!l.pdf || /^(electricity|motion|waves|gravity|light|atom|speed|magnet)-[0-3]$/.test(l.id),
        })),
    )
    .filter(({ course, lesson }) =>
      trimSearch(`${course.title.ar} ${course.title.en} ${lesson.title.ar} ${lesson.title.en}`).includes(
        trimSearch(q),
      ),
    );

  return (
    <div className="stack gap-5">
      <section className="card padded flex flex-wrap gap-3 items-center">
        <label className="control row flex-1 min-w-48">
          <Search size={18} className="text-muted" />
          <input
            type="search"
            className="outline-none w-full"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('ابحث في المذكرات والملخصات…', 'Search PDFs and summaries…')}
          />
        </label>
        <select
          className="control w-full sm:w-64"
          value={cid}
          onChange={(e) => setCid(e.target.value)}
          aria-label={t('الكورس', 'Course')}
        >
          <option value="">{t('كل كورساتي', 'All my courses')}</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {v(c.title)}
            </option>
          ))}
        </select>
        <span className="badge">
          {num(items.length)} {t('ملف', 'files')}
        </span>
      </section>

      {items.length ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map(({ course, lesson, hasPdf }) => (
            <article key={lesson.id} className="card p-4 between gap-3 flex-wrap">
              <div className="row gap-3 min-w-0 flex-1">
                <span className="ico">
                  <FileText size={20} />
                </span>
                <div className="min-w-0">
                  <b className="text-sm block truncate">{v(lesson.title)}</b>
                  <p className="sub truncate">{v(course.title)}</p>
                </div>
              </div>
              <div className="row gap-1.5 shrink-0">
                {hasPdf ? (
                  <Button asChild size="sm" variant="soft">
                    <a href={authUrl(`/api/media?c=${course.id}&l=${lesson.id}&kind=pdf`)} download>
                      <Download size={16} />
                      PDF
                    </a>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => download(v(lesson.body), `${lesson.id}.txt`)}
                  >
                    <Download size={16} />
                    TXT
                  </Button>
                )}
                <Button asChild size="icon" variant="ghost" aria-label={t('فتح الدرس', 'Open lesson')}>
                  <Link href={`/learn/${course.id}?lesson=${lesson.id}`}>
                    <ExternalLink size={16} />
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty icon={FolderOpen} title={t('لا توجد ملفات مطابقة', 'No matching files')} />
      )}
    </div>
  );
}

export function NotesHub({ me }: { me: Student }) {
  const { t, v, data, act, num } = useApp();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);

  const entries = Object.entries(me.notes)
    .map(([lid, body]) => {
      const course = data.courses.find((c) => lessons(c).some((l) => l.id === lid));
      const lesson = course && lessons(course).find((l) => l.id === lid);
      return course && lesson ? { course, lesson, body } : null;
    })
    .filter((x): x is { course: Course; lesson: ReturnType<typeof lessons>[number]; body: string } => !!x)
    .filter(({ course, lesson, body }) =>
      trimSearch(`${course.title.ar} ${lesson.title.ar} ${body}`).includes(trimSearch(q)),
    );

  const exportAll = () => {
    const text = entries
      .map((e) => `=== ${v(e.course.title)} · ${v(e.lesson.title)} ===\n${e.body}\n`)
      .join('\n');
    download(text, 'my-notes.txt');
  };

  return (
    <div className="stack gap-5">
      <section className="card padded between flex-wrap gap-3">
        <label className="control row flex-1 min-w-48">
          <Search size={18} className="text-muted" />
          <input
            type="search"
            className="outline-none w-full"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('ابحث في ملاحظاتك…', 'Search your notes…')}
          />
        </label>
        <div className="row gap-2">
          <span className="badge">
            {num(entries.length)} {t('ملاحظة', 'notes')}
          </span>
          <Button variant="outline" size="sm" disabled={!entries.length} onClick={exportAll}>
            <Download size={16} />
            {t('تصدير الكل', 'Export all')}
          </Button>
        </div>
      </section>

      {entries.length ? (
        <div className="grid gap-4">
          {entries.map(({ course, lesson, body }) => {
            const isEdit = editing === lesson.id;
            return (
              <article key={lesson.id} className="card padded stack gap-3">
                <div className="between flex-wrap gap-2">
                  <div>
                    <span className="badge mb-1">{v(course.title)}</span>
                    <h3 className="t4">{v(lesson.title)}</h3>
                  </div>
                  <div className="row gap-1.5">
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/learn/${course.id}?lesson=${lesson.id}`}>
                        <ExternalLink size={15} />
                        {t('الدرس', 'Lesson')}
                      </Link>
                    </Button>
                    {!isEdit && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditing(lesson.id);
                          setDraft(body);
                        }}
                      >
                        {t('تعديل', 'Edit')}
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-danger"
                      aria-label={t('حذف', 'Delete')}
                      onClick={async () => {
                        if (await act('note', { course: course.id, lesson: lesson.id, note: '' }))
                          toast.success(t('حُذفت الملاحظة', 'Note deleted'));
                      }}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
                {isEdit ? (
                  <div className="stack gap-2">
                    <textarea
                      className="control"
                      rows={5}
                      value={draft}
                      maxLength={8000}
                      onChange={(e) => setDraft(e.target.value)}
                    />
                    <div className="row gap-2">
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          if (await act('note', { course: course.id, lesson: lesson.id, note: draft })) {
                            toast.success(t('تم حفظ الملاحظة', 'Note saved'));
                            setEditing(null);
                          }
                          setBusy(false);
                        }}
                      >
                        <Check size={16} />
                        {t('حفظ', 'Save')}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditing(null)}>
                        {t('إلغاء', 'Cancel')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-body whitespace-pre-wrap break-words bg-wash rounded-xl p-4 text-sm leading-7">
                    {body}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <Empty icon={NotebookPen} title={t('لا توجد ملاحظات محفوظة بعد', 'No saved notes yet')}>
          <p className="sub">
            {t(
              'اكتب ملاحظاتك من تبويب «ملاحظاتي» داخل أي درس وستظهر كلها هنا.',
              'Write notes inside any lesson and they will all appear here.',
            )}
          </p>
          <Button asChild>
            <Link href="/student/courses">{t('افتح كورساتي', 'Open my courses')}</Link>
          </Button>
        </Empty>
      )}
    </div>
  );
}
