'use client';
import { useState } from 'react';
import {
  CalendarDays,
  Clock,
  FileText,
  Copy,
  FileCheck2,
  Link2,
  MessageCircle,
  MessageCircleReply,
  PlayCircle,
  Plus,
  Search,
  Send,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Empty, Stars } from '../shared';
import { dateKey, pickCourse, studentName } from '@/lib/model';
import { cn, trimSearch } from '@/lib/utils';
import { Field, Remove, SelectCourse, SelectGrade, Tabs, useSave } from './tools';
import { FileUploader } from '../uploader';

export function Grading() {
  const { t, v, lang, num, data, date, authUrl } = useApp();
  const { save, busy } = useSave();
  const teacher = data.role === 'teacher';
  const [section, setSection] = useState(0); // 0 = submissions, 1 = manage assignments
  const [active, setActive] = useState(0);
  const [id, setId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [mark, setMark] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [sheet, setSheet] = useState('');
  const [newCid, setNewCid] = useState(data.courses[0]?.id || '');
  const [defaultDue] = useState(() => dateKey(new Date(Date.now() + 86400000 * 5)));

  const list = data.submissions.filter((s) => active === 2 || !!active === (s.mark !== undefined));
  const current = list.find((s) => s.id === id);

  const quickNotes = [
    t('ممتاز يا بطل! خطوات الحل واضحة ومنظمة.', 'Excellent work! Clear and well-organized steps.'),
    t('أحسنت، لكن راجع الخطوة الأخيرة للوصول للناتج الأدق.', 'Good job, just double-check the final step.'),
    t('مجهود جيد! حاول كتابة القوانين والوحدات بوضوح أكبر.', 'Nice effort! Remember to write formulas and units clearly.'),
  ];

  return (
    <div className="stack gap-5">
      <div className="between flex-wrap gap-3">
        <Tabs
          items={teacher ? [t('تصحيح التسليمات', 'Submissions'), t('إدارة الواجبات', 'Assignments')] : [t('تصحيح التسليمات', 'Submissions')]}
          selected={section}
          onSelect={setSection}
        />
        {teacher && (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            {t('إنشاء واجب جديد', 'New assignment')}
          </Button>
        )}
      </div>

      {section === 0 ? (
        <>
          <Tabs
            items={[t('بانتظار التصحيح', 'To grade'), t('تم التصحيح', 'Graded'), t('الكل', 'All')]}
            selected={active}
            onSelect={setActive}
          />
          {list.length ? (
            list.map((s) => {
              const c = pickCourse(data, s.course);
              const asg = s.assignment && data.assignments.find((a) => a.id === s.assignment);
              const student = data.students.find((m) => m.id === s.student);
              return (
                <section className="card padded stack gap-3" key={s.id}>
                  <div className="between flex-wrap gap-2">
                    <div className="row gap-3">
                      <span className="ico">
                        <FileCheck2 />
                      </span>
                      <div>
                        <h2 className="t4">{student && studentName(student, lang)}</h2>
                        <p className="sub">
                          {asg ? v(asg.title) : c && v(c.title)} · {date(s.date, true)}
                        </p>
                      </div>
                    </div>
                    <span className={s.mark === undefined ? 'badge yellow' : 'badge green'}>
                      {s.mark === undefined ? t('بانتظار التصحيح', 'Pending') : `${num(s.mark)} / 100`}
                    </span>
                  </div>
                  {s.feedback && <p className="text-body bg-wash p-3 rounded-xl text-sm">{s.feedback}</p>}
                  <div className="row flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={authUrl('/api/upload?id=' + s.file)} target="_blank" rel="noreferrer">
                        {t('فتح ملف الحل', 'View file')}
                      </a>
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setId(s.id);
                        setMark(s.mark !== undefined ? String(s.mark) : '');
                        setFeedback(s.feedback || '');
                      }}
                    >
                      {s.mark === undefined ? t('تصحيح الواجب', 'Grade assignment') : t('تعديل الدرجة', 'Update grade')}
                    </Button>
                  </div>
                </section>
              );
            })
          ) : (
            <Empty icon={FileCheck2} title={t('لا توجد واجبات هنا حاليًا', 'No assignments here yet')} />
          )}
        </>
      ) : (
        <div className="stack gap-3">
          {data.assignments.length ? (
            data.assignments.map((a) => {
              const c = pickCourse(data, a.course);
              const count = data.submissions.filter((s) => s.assignment === a.id).length;
              return (
                <article key={a.id} className="card padded stack gap-3">
                  <div className="between flex-wrap gap-2">
                    <div>
                      <div className="row flex-wrap gap-1.5 mb-1">
                        {c && <span className="badge">{v(c.title)}</span>}
                        <span className="badge blue">
                          <Clock size={13} />
                          {t('التسليم:', 'Due:')} {date(a.due)}
                        </span>
                        <span className="badge green">
                          {num(count)} {t('تسليم', 'submitted')}
                        </span>
                      </div>
                      <h3 className="t4">{v(a.title)}</h3>
                    </div>
                    <div className="row gap-1.5">
                      {a.file && (
                        <Button asChild size="sm" variant="outline">
                          <a href={authUrl('/api/upload?id=' + a.file)} target="_blank" rel="noreferrer">
                            <FileText size={15} />
                            {t('ملف الأسئلة', 'Questions PDF')}
                          </a>
                        </Button>
                      )}
                      <Remove id={a.id} type="assignments" />
                    </div>
                  </div>
                  <p className="sub">{v(a.instructions)}</p>
                </article>
              );
            })
          ) : (
            <Empty icon={FileCheck2} title={t('لم تنشئ واجبات مخصصة بعد', 'No custom assignments yet')} />
          )}
        </div>
      )}

      <Modal open={!!current} onClose={() => setId('')} title={t('تصحيح الواجب', 'Grade assignment')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await save('grade', { id, mark, feedback }, t('أُرسلت الدرجة للطالب', 'Grade sent to student')))
              setId('');
          }}
        >
          <label className="field">
            {t('الدرجة من ١٠٠', 'Score out of 100')}
            <input
              className="control"
              type="number"
              min={0}
              max={100}
              required
              value={mark}
              onChange={(e) => setMark(e.target.value)}
            />
          </label>
          <div className="row flex-wrap gap-1.5">
            {quickNotes.map((note) => (
              <button
                key={note}
                type="button"
                onClick={() => setFeedback(note)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-panel hover:bg-tint hover:text-primary transition text-start"
              >
                + {note.slice(0, 32)}…
              </button>
            ))}
          </div>
          <label className="field">
            {t('ملاحظات للطالب', 'Student feedback')}
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              required
              className="control"
              rows={4}
              maxLength={1200}
            />
          </label>
          <Button disabled={busy}>
            <Send size={16} />
            {t('حفظ وإرسال', 'Save and send')}
          </Button>
        </form>
      </Modal>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t('إنشاء واجب جديد', 'Create assignment')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            if (
              await save(
                'assignment',
                { ...f, course: newCid, file: sheet },
                t('تم نشر الواجب وإشعار الطلاب', 'Assignment published'),
              )
            ) {
              setCreateOpen(false);
              setSheet('');
            }
          }}
        >
          <label className="field">
            {t('الكورس', 'Course')}
            <SelectCourse id={newCid} set={setNewCid} />
          </label>
          <Field label={t('عنوان الواجب', 'Title')} name="title" max={120} />
          <label className="field">
            {t('التعليمات والمطلوب', 'Instructions')}
            <textarea name="instructions" className="control" rows={4} required maxLength={1200} />
          </label>
          <FileUploader
            kind="sheet"
            label={t('ملف أسئلة الواجب PDF (اختياري)', 'Assignment questions PDF (optional)')}
            value={sheet}
            onChange={setSheet}
          />
          <div className="two-cols">
            <Field label={t('آخر موعد للتسليم', 'Due date')} name="due" type="date" defaultValue={defaultDue} />
            <Field label={t('الدرجة العظمى', 'Max score')} name="max" type="number" min={10} max={200} defaultValue={100} />
          </div>
          <Button disabled={busy}>
            <Plus size={17} />
            {t('نشر الواجب', 'Publish assignment')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}

export function Discussions() {
  const { t, v, data, date } = useApp();
  const { save, busy } = useSave();
  const [tab, setTab] = useState(0);
  const [q, setQ] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [reply, setReply] = useState('');
  const kinds = ['question', 'review', 'contact'];
  const teacher = data.role === 'teacher';
  const list = data.posts
    .filter((p) => p.kind === kinds[tab])
    .filter((p) => !(tab === 0 && onlyOpen && p.reply))
    .filter((p) => trimSearch(`${p.name} ${p.content.ar} ${p.content.en}`).includes(trimSearch(q)));
  const target = list.find((p) => p.id === reply);

  return (
    <div className="stack gap-4">
      <div className="between flex-wrap gap-3">
        <Tabs
          items={[
            t('الأسئلة', 'Questions'),
            t('التقييمات', 'Reviews'),
            ...(teacher ? [t('رسائل الزوار', 'Contact inbox')] : []),
          ]}
          selected={tab}
          onSelect={setTab}
        />
        <div className="row flex-wrap gap-2">
          {tab === 0 && (
            <label className="check text-sm">
              <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
              {t('بدون رد فقط', 'Unanswered only')}
            </label>
          )}
          <label className="control row w-full sm:w-60">
            <Search size={17} className="text-muted" />
            <input
              type="search"
              className="outline-none w-full"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('بحث…', 'Search…')}
            />
          </label>
        </div>
      </div>
      {list.length ? (
        list.map((p) => {
          const course = pickCourse(data, p.course || '');
          return (
            <section key={p.id} className="card padded stack gap-3">
              <div className="between flex-wrap gap-2">
                <div className="row gap-3">
                  <span className="ico">
                    <MessageCircle />
                  </span>
                  <div>
                    <h3>{p.name}</h3>
                    <p className="sub">
                      {date(p.date, true)} {course && ' · ' + v(course.title)}
                    </p>
                  </div>
                </div>
                {p.rating ? (
                  <Stars count={p.rating} />
                ) : p.title ? (
                  <b dir="auto">{v(p.title)}</b>
                ) : (
                  <span className={'badge ' + (p.reply ? 'green' : 'yellow')}>
                    {p.reply ? t('تم الرد', 'Answered') : t('بانتظار الرد', 'Awaiting reply')}
                  </span>
                )}
              </div>
              <p className="text-body break-words">{v(p.content)}</p>
              {p.reply && <p className="rounded-xl bg-wash p-4 break-words text-sm">{p.reply}</p>}
              <div className="row flex-wrap gap-2">
                {p.kind === 'contact' ? (
                  <Remove id={p.id} type="posts" />
                ) : (
                  <>
                    <Button size="sm" onClick={() => setReply(p.id)}>
                      <MessageCircleReply size={16} />
                      {p.reply ? t('تعديل الرد', 'Edit reply') : t('رد', 'Reply')}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => save('moderate', { id: p.id })}>
                      {p.hidden ? t('إظهار', 'Show') : t('إخفاء', 'Hide')}
                    </Button>
                    {teacher && <Remove id={p.id} type="posts" />}
                  </>
                )}
              </div>
            </section>
          );
        })
      ) : (
        <Empty icon={MessageCircle} title={t('لا توجد رسائل في هذا القسم', 'No messages in this section')} />
      )}
      <Modal open={!!target} onClose={() => setReply('')} title={t('إرسال رد', 'Send a reply')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await save('answer', { id: reply, reply: new FormData(e.currentTarget).get('reply') })) setReply('');
          }}
        >
          <p className="bg-panel p-3 rounded-xl text-sm">{target && v(target.content)}</p>
          <textarea
            className="control"
            rows={5}
            name="reply"
            placeholder={t('اكتب الرد هنا…', 'Write a reply…')}
            required
            defaultValue={target?.reply}
            maxLength={1200}
          />
          <Button disabled={busy}>
            <Send size={16} />
            {t('إرسال', 'Send')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}

export function LiveClasses() {
  const { t, v, date, data, grade, num } = useApp();
  const { save, busy } = useSave();
  const [now] = useState(() => Date.now());
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(false);
  const [recId, setRecId] = useState('');
  const [year, setYear] = useState(0);

  const upcoming = data.events.filter((e) => new Date(e.date).getTime() > now);
  const past = data.events.filter((e) => new Date(e.date).getTime() <= now).reverse();
  const shown = tab === 0 ? upcoming : past;
  const recEvent = data.events.find((e) => e.id === recId);

  return (
    <div className="stack gap-5">
      <div className="between flex-wrap gap-3">
        <Tabs
          items={[
            `${t('القادمة', 'Upcoming')} (${num(upcoming.length)})`,
            `${t('السابقة والمسجّلة', 'Past & replays')} (${num(past.length)})`,
          ]}
          selected={tab}
          onSelect={setTab}
        />
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} />
          {t('جدولة حصة', 'Schedule class')}
        </Button>
      </div>

      {shown.length ? (
        shown.map((e) => (
          <section key={e.id} className="card padded stack gap-3">
            <div className="between flex-wrap gap-3">
              <div className="row gap-3">
                <span className={cn('ico', tab === 0 ? 'blue' : 'green')}>
                  <CalendarDays />
                </span>
                <div>
                  <h3 className="t4">{v(e.title)}</h3>
                  <p className="sub">
                    {date(e.date, true)} · {grade(e.grade)}
                    {e.duration ? ` · ${num(e.duration)} ${t('دقيقة', 'min')}` : ''}
                  </p>
                </div>
              </div>
              {e.recording && <span className="badge green">{t('التسجيل متاح', 'Recording added')}</span>}
            </div>
            {e.description && <p className="sub">{v(e.description)}</p>}
            <div className="row flex-wrap gap-2">
              <Button variant="soft" asChild size="sm">
                <a href={e.url} target="_blank" rel="noreferrer">
                  <Video size={16} />
                  {e.url.includes('zoom.us') ? 'Zoom' : 'Google Meet'}
                </a>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(e.url);
                    toast.success(t('تم نسخ رابط الحصة', 'Link copied'));
                  } catch {
                    toast.error(t('تعذّر النسخ', 'Copy failed'));
                  }
                }}
              >
                <Copy size={15} />
                {t('نسخ الرابط', 'Copy link')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setRecId(e.id)}>
                {e.recording ? <PlayCircle size={15} /> : <Link2 size={15} />}
                {e.recording ? t('تعديل التسجيل', 'Edit replay') : t('إضافة رابط التسجيل', 'Add replay')}
              </Button>
              <Remove id={e.id} type="events" />
            </div>
          </section>
        ))
      ) : (
        <Empty title={t('لا توجد حصص في هذا القسم', 'No sessions here')} />
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('جدولة حصة مباشرة', 'Schedule a live session')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (
              await save('schedule', {
                title: f.get('title'),
                description: f.get('description'),
                duration: f.get('duration'),
                grade: year,
                date: new Date(String(f.get('date')) + ':00+02:00').toISOString(),
                url: f.get('url'),
              })
            )
              setOpen(false);
          }}
        >
          <Field label={t('عنوان الحصة', 'Session title')} name="title" />
          <label className="field">
            {t('وصف مختصر (اختياري)', 'Short description (optional)')}
            <textarea name="description" className="control" rows={2} maxLength={400} />
          </label>
          <div className="two-cols">
            <label className="field">
              {t('الصف', 'Year')}
              <SelectGrade all id={year} set={setYear} />
            </label>
            <Field label={t('المدة (دقيقة)', 'Duration (min)')} name="duration" type="number" min={15} max={360} defaultValue={60} />
          </div>
          <Field label={t('التاريخ والوقت (توقيت القاهرة)', 'Date & time (Cairo)')} name="date" type="datetime-local" />
          <Field
            label={t('رابط Zoom أو Google Meet', 'Zoom or Google Meet link')}
            name="url"
            type="url"
            placeholder="https://meet.google.com/…"
          />
          <Button disabled={busy}>{t('حفظ وإظهار للطلاب', 'Save and show to students')}</Button>
        </form>
      </Modal>

      <Modal open={!!recEvent} onClose={() => setRecId('')} title={t('رابط تسجيل الحصة', 'Session recording link')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await save('recording', { id: recId, recording: new FormData(e.currentTarget).get('recording') }))
              setRecId('');
          }}
        >
          <p className="sub">
            {t(
              'أضف رابط الفيديو المسجّل ليتمكن الطلاب من مشاهدته من صفحة الجدول بعد انتهاء الحصة.',
              'Paste a recording URL so students can watch the replay after the class ends.',
            )}
          </p>
          <Field
            label={t('رابط التسجيل (HTTPS)', 'Recording URL (HTTPS)')}
            name="recording"
            type="url"
            required={false}
            defaultValue={recEvent?.recording || ''}
            placeholder="https://…"
          />
          <Button disabled={busy}>{t('حفظ الرابط', 'Save link')}</Button>
        </form>
      </Modal>
    </div>
  );
}
