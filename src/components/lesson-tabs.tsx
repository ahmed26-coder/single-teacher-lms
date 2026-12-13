'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Check,
  Download,
  FileText,
  Files,
  LoaderCircle,
  MessageCircleQuestion,
  NotebookPen,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Button } from './ui/button';
import { authHeaders } from '@/lib/client-session';
import { cn, download } from '@/lib/utils';
import { type Course, type Lesson } from '@/lib/model';
import { mediaLink } from './video-player';
import { Empty } from './shared';

type Context = { lesson: Lesson; course: Course };
export function LessonTabs({
  lesson: l,
  course: c,
  active,
  setTab,
  path,
}: Context & { active: string; setTab: (s: string) => void; path: string }) {
  const { data, t, v, act, me, date, authUrl } = useApp();
  const signed = data.role === 'student';
  const enrolled = signed && me?.courses.includes(c.id);
  const [note, setNote] = useState(signed ? me?.notes[l.id] || '' : '');
  const [body, setBody] = useState('');
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [busy, setBusy] = useState(false);
  const tabs = [
    ['overview', t('نظرة عامة', 'Overview'), BookOpen],
    ['files', t('الملفات', 'Files'), Files],
    ['qa', t('أسئلة وأجوبة', 'Q&A'), MessageCircleQuestion],
    ['notes', t('ملاحظاتي', 'Notes'), NotebookPen],
    ['rating', t('التقييم', 'Review'), Star],
    ['assistant', t('المساعد', 'Assistant'), Sparkles],
  ] as const;
  const posts = data.posts.filter((p) => p.kind === 'question' && p.lesson === l.id && !p.hidden);
  const myReview = data.posts.find((p) => p.kind === 'review' && p.course === c.id && p.author === me?.id);
  const login = (
    <Button asChild variant="outline">
      <Link href={'/login?next=' + encodeURIComponent(path)}>
        {t('تسجيل الدخول للمشاركة', 'Sign in to participate')}
      </Link>
    </Button>
  );
  const post = async (kind: 'question' | 'review') => {
    setBusy(true);
    const r = await act('post', {
      course: c.id,
      lesson: l.id,
      kind,
      rating,
      content: kind === 'question' ? body : review,
    });
    setBusy(false);
    if (r) {
      toast.success(t('تم الإرسال', 'Submitted'));
      setBody('');
      setReview('');
    }
  };
  return (
    <section className="card p-3 sm:p-5">
      <div className="tabs pb-3 border-b" role="navigation">
        {tabs.map(([id, name, Icon]) => (
          <button
            key={id}
            className={cn('tab px-3 text-sm', active === id && 'active')}
            aria-pressed={id === active}
            onClick={(e) => {
              setTab(id);
              e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }}
          >
            <Icon size={17} />
            {name}
          </button>
        ))}
      </div>
      <div className="pt-5 px-1 pb-2 stack items-start">
        {active === 'overview' && (
          <>
            <h3 className="t4">{v(l.title)}</h3>
            <p className="text-body leading-[2] whitespace-pre-line">{v(l.body)}</p>
            <div className="row gap-3 flex-wrap">
              <Button variant="soft" size="sm" onClick={() => setTab('assistant')}>
                <Sparkles />
                {t('بسّط لي الفكرة', 'Explain simply')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setTab('files')}>
                <Download />
                {t('ملف الدرس', 'Lesson file')}
              </Button>
            </div>
          </>
        )}
        {active === 'files' && (
          <>
            <h3 className="t4">{t('المرفقات وملخص الدرس', 'Resources and summary')}</h3>
            <div className="between flex-wrap bg-panel rounded-xl p-4 w-full">
              <div className="row">
                <FileText className="text-primary" />
                <span className="font-bold text-sm">{v(l.title)}</span>
              </div>
              {l.pdf || /^(electricity|motion|waves|gravity|light|atom|speed|magnet)-[0-3]$/.test(l.id) ? (
                <Button asChild size="sm" variant="outline">
                  <a href={authUrl(mediaLink(c, l, 'pdf'))} download>
                    <Download />
                    {t('تحميل PDF', 'Download PDF')}
                  </a>
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => download(v(l.body), 'summary.txt')}>
                  <Download />
                  {t('تنزيل الملخص', 'Download summary')}
                </Button>
              )}
            </div>
            {enrolled && (
              <Link href={`/student/assignments?course=${c.id}`} className="link">
                {t('تسليم واجب الكورس', 'Submit course assignment')}
              </Link>
            )}
          </>
        )}
        {active === 'qa' && (
          <>
            <h3 className="t4">{t('اسأل المدرس', 'Ask your teacher')}</h3>
            {signed ? (
              <form
                className="stack items-start w-full"
                onSubmit={(e) => {
                  e.preventDefault();
                  void post('question');
                }}
              >
                <textarea
                  required
                  className="control"
                  minLength={2}
                  maxLength={1600}
                  value={body}
                  rows={3}
                  placeholder={t('اكتب سؤالك عن الدرس…', 'What would you like to know?')}
                  onChange={(e) => setBody(e.target.value)}
                />
                <Button disabled={busy}>
                  <Send />
                  {t('إرسال السؤال', 'Ask question')}
                </Button>
              </form>
            ) : (
              login
            )}
            <div className="w-full stack">
              {posts.map((p) => (
                <article className="border-t pt-4" key={p.id}>
                  <div className="between">
                    <b>{p.name}</b>
                    <span className="sub">{date(p.date)}</span>
                  </div>
                  <p className="text-body my-2 break-words">{v(p.content)}</p>
                  {p.reply ? (
                    <div className="bg-wash rounded-xl p-4 text-sm">
                      <b className="text-primary">{v(data.site.name)}</b>
                      <p className="break-words">{p.reply}</p>
                    </div>
                  ) : (
                    <span className="badge yellow">{t('بانتظار الرد', 'Awaiting reply')}</span>
                  )}
                </article>
              ))}
              {!posts.length && (
                <p className="sub">
                  {t('لا توجد أسئلة بعد. كن أول من يسأل.', 'No questions yet. Ask the first one.')}
                </p>
              )}
            </div>
          </>
        )}
        {active === 'notes' &&
          (signed ? (
            <>
              <h3 className="t4">{t('ملاحظاتي الخاصة', 'My private notes')}</h3>
              <textarea
                className="control"
                value={note}
                rows={5}
                maxLength={8000}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t('اكتب أهم الأفكار هنا…', 'Write down the key ideas…')}
              />
              <div className="row flex-wrap">
                <Button
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    if (await act('note', { course: c.id, lesson: l.id, note }))
                      toast.success(t('حُفظت ملاحظاتك', 'Notes saved'));
                    setBusy(false);
                  }}
                >
                  <Check />
                  {t('حفظ الملاحظات', 'Save notes')}
                </Button>
                <Button disabled={!note.trim()} variant="outline" onClick={() => download(note, `${l.id}.txt`)}>
                  <Download />
                  {t('تنزيل', 'Download')}
                </Button>
              </div>
            </>
          ) : (
            login
          ))}
        {active === 'rating' &&
          (enrolled ? (
            <form
              className="stack items-start w-full"
              onSubmit={(e) => {
                e.preventDefault();
                void post('review');
              }}
            >
              <h3 className="t4">{t('كيف كانت تجربة الكورس؟', 'How was this course?')}</h3>
              {myReview && (
                <p className="sub">
                  {t('آخر تقييم لك:', 'Your last review:')} {myReview.rating}/5 · {v(myReview.content)}
                </p>
              )}
              <div className="row" dir="ltr">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    aria-label={`${n}/5`}
                    aria-pressed={rating === n}
                    className="text-award w-11 h-11 grid place-items-center"
                    onClick={() => setRating(n)}
                  >
                    <Star fill={n <= rating ? 'currentColor' : 'none'} size={33} />
                  </button>
                ))}
              </div>
              <textarea
                required
                minLength={2}
                maxLength={1600}
                className="control"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder={t('شارك تجربتك…', 'Share your experience…')}
                rows={3}
              />
              <Button disabled={busy}>{t('إرسال التقييم', 'Post review')}</Button>
            </form>
          ) : (
            <Empty title={t('التقييم متاح بعد الاشتراك', 'Enroll to leave a review')} icon={Star} />
          ))}
        <div className={cn('w-full', active !== 'assistant' && 'hidden')}>
          <Assistant course={c} lesson={l} />
        </div>
      </div>
    </section>
  );
}
function Assistant({ lesson, course }: Context) {
  const { t, v, lang } = useApp();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<{ q: string; a: string; local: boolean }[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const ask = async (question: string) => {
    if (!question.trim() || busy) return;
    setBusy(true);
    setQ('');
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders({ 'content-type': 'application/json' }),
        body: JSON.stringify({ question, course: course.id, lesson: lesson.id, lang }),
      });
      if (!res.ok) throw Error();
      const out = await res.json();
      setChat((prev) => [...prev.slice(-8), { q: question, a: out.answer, local: out.local }]);
      setTimeout(() => box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }), 50);
    } catch {
      toast.error(t('تعذّر تجهيز الرد', 'Could not get a reply'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="stack">
      <h3 className="row t4">
        <Sparkles className="text-primary" />
        {t('مساعد الدرس', 'Lesson assistant')}
      </h3>
      <p className="sub">
        {t(
          'إجابات مبنية على شرح المدرس في هذا الدرس فقط.',
          'Answers grounded only in your teacher’s notes for this lesson.',
        )}
      </p>
      <div ref={box} className="max-h-80 overflow-y-auto stack" aria-live="polite">
        {chat.map((m, i) => (
          <div className="stack gap-2" key={i}>
            <b className="text-sm">{m.q}</b>
            <div className="bg-wash p-4 rounded-xl whitespace-pre-line">
              <p>{m.a}</p>
              <small className="text-muted block mt-2">
                {m.local ? t('مساعد محلي', 'Local assistant') : 'AI'} · {v(lesson.title)}
              </small>
            </div>
          </div>
        ))}
      </div>
      <div className="row flex-wrap">
        {[
          t('لخّص الدرس', 'Summarize the lesson'),
          t('اشرح ببساطة', 'Explain simply'),
          t('اختبرني', 'Test me'),
        ].map((s) => (
          <Button key={s} size="sm" variant="soft" disabled={busy} onClick={() => ask(s)}>
            {s}
          </Button>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(q);
        }}
      >
        <input
          className="control"
          placeholder={t('اسأل عن نقطة في الدرس…', 'Ask about the lesson…')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          required
          maxLength={420}
        />
        <Button disabled={busy} size="icon" aria-label={t('إرسال', 'Send')}>
          {busy ? <LoaderCircle className="animate-spin" /> : <Send />}
        </Button>
      </form>
    </div>
  );
}
