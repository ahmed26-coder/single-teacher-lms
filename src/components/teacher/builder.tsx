'use client';
import { useState, type DragEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpenCheck,
  Check,
  ChevronDown,
  Eye,
  GripVertical,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { FileUploader } from '../uploader';
import { cn } from '@/lib/utils';
import {
  lessons,
  pickCourse,
  quizFor,
  text,
  type Chapter,
  type Copy,
  type Course,
  type Grade,
  type Lesson,
} from '@/lib/model';
import { SelectGrade, useSave } from './tools';

const newId = () => crypto.randomUUID();
const sampleLesson = (n: number, preview = false): Lesson => ({
  id: newId(),
  title: text('الدرس ' + n, 'Lesson ' + n),
  body: text('اكتب هنا أهم الأفكار والأمثلة.', 'Add the main ideas and examples here.'),
  seconds: 30,
  preview,
});
const chapter = (n: number): Chapter => ({
  id: newId(),
  title: text('القسم ' + n, 'Section ' + n),
  lessons: [sampleLesson(1, n === 1)],
});
const blank = (): Course => ({
  id: newId(),
  title: text(''),
  summary: text(''),
  grade: 1,
  term: 1,
  unit: 1,
  image: 0,
  price: 0,
  before: 0,
  rating: 5,
  count: 0,
  published: false,
  gated: false,
  chapters: [chapter(1)],
});
function move<T>(list: T[], from: number, to: number) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const copy = [...list];
  copy.splice(to, 0, copy.splice(from, 1)[0]);
  return copy;
}
function reorderData(e: DragEvent, group: string, from: number) {
  e.stopPropagation();
  e.dataTransfer.setData('text/plain', group + ':' + from);
  e.dataTransfer.effectAllowed = 'move';
}
function drop(e: DragEvent, group: string, to: number, apply: (from: number, to: number) => void) {
  e.preventDefault();
  e.stopPropagation();
  const [target, s] = e.dataTransfer.getData('text/plain').split(':');
  if (target === group && Number.isInteger(+s)) apply(+s, to);
}
function Reorder({
  index,
  total,
  group,
  onMove,
  onDelete,
}: {
  index: number;
  total: number;
  group: string;
  onMove: (a: number, b: number) => void;
  onDelete: () => void;
}) {
  const { t } = useApp();
  return (
    <div className="row gap-0">
      <span
        className="grid place-items-center w-9 h-11 text-muted cursor-grab"
        title={t('اسحب لإعادة الترتيب', 'Drag to reorder')}
        draggable
        onDragStart={(e) => reorderData(e, group, index)}
      >
        <GripVertical size={20} />
      </span>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onMove(index, index - 1)}
        disabled={!index}
        aria-label={t('لأعلى', 'Move up')}
      >
        <ArrowUp />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onMove(index, index + 1)}
        disabled={index === total - 1}
        aria-label={t('لأسفل', 'Move down')}
      >
        <ArrowDown />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="text-danger"
        disabled={total <= 1}
        onClick={onDelete}
        aria-label={t('حذف', 'Remove')}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
function CopyInput({
  label,
  value,
  update,
  multi = false,
  limit = 130,
}: {
  label: string;
  value: Copy;
  update: (a: Copy) => void;
  multi?: boolean;
  limit?: number;
}) {
  const { lang } = useApp();
  const Control = multi ? 'textarea' : 'input';
  return (
    <label className="field flex-1">
      {label}
      <Control
        className={cn('control', multi && 'min-h-28')}
        value={value[lang]}
        maxLength={limit}
        onChange={(e) => {
          const s = e.target.value;
          update({
            ar: lang === 'ar' || value.en === value.ar ? s : value.ar,
            en: lang === 'en' || value.ar === value.en ? s : value.en,
          });
        }}
      />
    </label>
  );
}
export function CourseBuilder() {
  const { t, data, num, v } = useApp();
  const params = useSearchParams();
  const edit = params.get('edit') || '';
  const existing = pickCourse(data, edit);
  const [c, set] = useState<Course>(() => existing || blank());
  const [step, setStep] = useState(0);
  const { save, busy } = useSave();
  const router = useRouter();
  const patch = (part: Partial<Course>) => set((old) => ({ ...old, ...part }));
  const updateChapter = (id: string, change: (chapter: Chapter) => Chapter) =>
    set((old) => ({ ...old, chapters: old.chapters.map((ch) => (ch.id === id ? change(ch) : ch)) }));
  const updateLesson = (id: string, lid: string, values: Partial<Lesson>) =>
    updateChapter(id, (ch) => ({
      ...ch,
      lessons: ch.lessons.map((l) => (l.id === lid ? { ...l, ...values } : l)),
    }));
  const moveChapter = (a: number, b: number) => patch({ chapters: move(c.chapters, a, b) });
  const moveLesson = (ch: Chapter, a: number, b: number) =>
    updateChapter(ch.id, (old) => ({ ...old, lessons: move(old.lessons, a, b) }));
  const titles = [
    t('المعلومات', 'Information'),
    t('المنهج', 'Curriculum'),
    t('التسعير', 'Pricing'),
    t('النشر', 'Publish'),
  ];
  const validCopy = (s: Copy) => s.ar.trim() && s.en.trim();
  const validate = (target: number) => {
    if (target > 0 && (!validCopy(c.title) || !validCopy(c.summary))) {
      toast.error(t('أضف عنوان الكورس ووصفه', 'Add a title and description'));
      setStep(0);
      return false;
    }
    if (
      target > 1 &&
      (c.chapters.some((ch) => !validCopy(ch.title)) ||
        lessons(c).some((l) => !validCopy(l.title) || !validCopy(l.body)))
    ) {
      toast.error(t('راجع عناوين الأقسام والدروس ووصفها', 'Check section titles and lesson details'));
      setStep(1);
      return false;
    }
    if (target > 2 && (c.price < 0 || c.price > 100000 || !Number.isInteger(c.price))) {
      toast.error(t('السعر يجب أن يكون رقمًا صحيحًا موجبًا أو صفرًا', 'Use a whole nonnegative price'));
      setStep(2);
      return false;
    }
    return true;
  };
  const go = (i: number) => {
    if (i < step || validate(i)) {
      setStep(i);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const submit = async (published: boolean, preview = false) => {
    if (!validate(4)) return;
    if (c.gated && !canGate) {
      toast.info(
        t(
          'ألغِ شرط الاختبار حتى تضيف أسئلة للدروس الجديدة.',
          'Disable gating until questions have been added for new lessons.',
        ),
      );
      setStep(1);
      return;
    }
    const result = await save(
      'course',
      { course: { ...c, published, before: c.before > c.price ? c.before : 0 } },
      published ? t('تم نشر الكورس', 'Course published') : t('تم حفظ المسودة', 'Draft saved'),
    );
    if (result) router.push(preview ? `/courses/${c.id}` : '/teacher/courses');
  };
  const canGate = lessons(c).every((l) => quizFor(data, c, l).length > 0);
  return (
    <section className="card padded stack gap-6">
      <div className="between flex-wrap">
        <h2 className="t3">
          {edit ? t('تعديل الكورس', 'Edit course') : t('إنشاء كورس جديد', 'Create course')}
        </h2>
        <Button variant="soft" size="sm" onClick={() => submit(false)} disabled={busy}>
          <Save />
          {t('حفظ كمسودة', 'Save draft')}
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-1 sm:gap-3 border-b pb-5">
        {titles.map((name, i) => (
          <button
            key={name}
            onClick={() => go(i)}
            className={cn(
              'flex justify-center items-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold flex-col sm:flex-row',
              i === step ? 'bg-tint text-primary' : i < step ? 'text-success' : 'text-muted',
            )}
          >
            <span className="border grid place-items-center rounded-full h-7 w-7 text-xs">
              {i < step ? <Check size={16} /> : num(i + 1)}
            </span>
            {name}
          </button>
        ))}
      </div>
      {step === 0 && (
        <div className="stack">
          <CopyInput
            label={t('عنوان الكورس', 'Course title')}
            value={c.title}
            update={(title) => patch({ title })}
          />
          <CopyInput
            label={t('نبذة عن الكورس', 'Course description')}
            value={c.summary}
            update={(summary) => patch({ summary })}
            multi
            limit={1500}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="field">
              {t('الصف', 'School year')}
              <SelectGrade id={c.grade} set={(val) => patch({ grade: val as Grade })} />
            </label>
            <label className="field">
              {t('الترم', 'Term')}
              <select className="control" value={c.term} onChange={(e) => patch({ term: +e.target.value })}>
                {[1, 2].map((n) => (
                  <option key={n} value={n}>
                    {num(n)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              {t('الوحدة', 'Unit')}
              <select value={c.unit} onChange={(e) => patch({ unit: +e.target.value })} className="control">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {num(n)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <h3 className="text-sm">{t('اختر صورة الغلاف', 'Choose a cover')}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 8 }, (_, i) => (
              <button
                key={i}
                onClick={() => patch({ image: i })}
                className={cn('relative rounded-xl overflow-hidden', c.image === i && 'ring-4 ring-primary')}
                aria-pressed={c.image === i}
                aria-label={`${t('الغلاف', 'Cover')} ${num(i + 1)}`}
              >
                <Image
                  src={'/images/course' + i + '.webp'}
                  alt=""
                  width={260}
                  height={146}
                  className="w-full"
                />
                {c.image === i && (
                  <span className="absolute end-2 top-2 bg-primary rounded-full p-1 text-white">
                    <Check size={16} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="stack gap-5">
          <p className="sub">
            {t(
              'اسحب من النقاط لترتيب العناصر أو استخدم الأسهم. الدرس الأول مجاني دائمًا. إن لم ترفع فيديو سيُعرض نص الدرس على مشهد الغلاف.',
              'Drag the handles or use the arrow buttons. The first lesson is free. Without a video, the lesson text plays over the selected cover.',
            )}
          </p>
          {c.chapters.map((ch, i) => (
            <section
              className="border border-border rounded-2xl p-3 sm:p-5 bg-panel stack"
              key={ch.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => drop(e, 'chapter', i, moveChapter)}
            >
              <div className="between flex-wrap">
                <div className="min-w-[180px] flex-1">
                  <CopyInput
                    label={t('عنوان القسم', 'Section title')}
                    value={ch.title}
                    update={(title) => updateChapter(ch.id, (old) => ({ ...old, title }))}
                  />
                </div>
                <Reorder
                  index={i}
                  total={c.chapters.length}
                  group="chapter"
                  onMove={moveChapter}
                  onDelete={() => patch({ chapters: c.chapters.filter((x) => x.id !== ch.id) })}
                />
              </div>
              {ch.lessons.map((l, j) => (
                <div
                  key={l.id}
                  className="card p-3 sm:p-4"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => drop(e, ch.id, j, (a, b) => moveLesson(ch, a, b))}
                >
                  <div className="between flex-wrap">
                    <b className="text-primary text-sm">
                      {t('الدرس', 'Lesson')} {num(j + 1)}
                    </b>
                    <Reorder
                      index={j}
                      group={ch.id}
                      total={ch.lessons.length}
                      onMove={(a, b) => moveLesson(ch, a, b)}
                      onDelete={() =>
                        updateChapter(ch.id, (old) => ({
                          ...old,
                          lessons: old.lessons.filter((x) => x.id !== l.id),
                        }))
                      }
                    />
                  </div>
                  <details open={i + j === 0}>
                    <summary className="between text-sm font-bold py-3 list-none">
                      {v(l.title)} <ChevronDown size={17} />
                    </summary>
                    <div className="stack">
                      <CopyInput
                        label={t('عنوان الدرس', 'Lesson title')}
                        value={l.title}
                        update={(title) => updateLesson(ch.id, l.id, { title })}
                      />
                      <CopyInput
                        label={t('محتوى الدرس للمراجعة والمساعد', 'Lesson content for notes and assistant')}
                        value={l.body}
                        update={(body) => updateLesson(ch.id, l.id, { body })}
                        multi
                        limit={2500}
                      />
                      <div className="two-cols">
                        <FileUploader
                          label={t('فيديو الدرس', 'Lesson video')}
                          kind="lesson"
                          value={l.video}
                          onChange={(video) =>
                            updateLesson(ch.id, l.id, { video: video || undefined, seconds: 30 })
                          }
                          onDuration={(seconds) => updateLesson(ch.id, l.id, { seconds })}
                        />
                        <FileUploader
                          label={t('ملخص PDF', 'PDF notes')}
                          kind="sheet"
                          value={l.pdf}
                          onChange={(pdf) => updateLesson(ch.id, l.id, { pdf: pdf || undefined })}
                        />
                      </div>
                      <div className="between flex-wrap">
                        <label className="check text-sm">
                          <input
                            type="checkbox"
                            checked={i + j === 0 || l.preview}
                            disabled={i + j === 0}
                            onChange={(e) => updateLesson(ch.id, l.id, { preview: e.target.checked })}
                          />
                          {t('معاينة مجانية', 'Free preview')}
                        </label>
                        <span className="sub">
                          {num(l.seconds)} {t('ثانية', 'seconds')}
                        </span>
                      </div>
                    </div>
                  </details>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() =>
                  updateChapter(ch.id, (old) => ({
                    ...old,
                    lessons: [...old.lessons, sampleLesson(old.lessons.length + 1)],
                  }))
                }
              >
                <Plus />
                {t('إضافة درس', 'Add lesson')}
              </Button>
            </section>
          ))}
          <Button
            variant="soft"
            onClick={() => patch({ chapters: [...c.chapters, chapter(c.chapters.length + 1)] })}
          >
            <Plus />
            {t('إضافة قسم', 'Add section')}
          </Button>
          <label className="check">
            <input
              type="checkbox"
              checked={c.gated}
              disabled={!canGate && !c.gated}
              onChange={(e) => patch({ gated: e.target.checked })}
            />
            {t(
              'اشترط النجاح في اختبار الدرس قبل فتح الدرس التالي',
              'Require a passing grade to unlock the next lesson',
            )}
          </label>
          {!canGate && (
            <p className="sub">
              {t(
                'احفظ المسودة أولًا ثم اربط كل درس باختبار من بنك الأسئلة لتفعيل هذا الخيار.',
                'Save the draft, then add questions to every lesson to enable this option.',
              )}
            </p>
          )}
        </div>
      )}
      {step === 2 && (
        <div className="stack">
          <div className="two-cols">
            <label className="field">
              {t('السعر بالجنيه المصري', 'Price (EGP)')}
              <input
                className="control"
                min={0}
                max={100000}
                type="number"
                value={c.price || ''}
                placeholder="0"
                onChange={(e) => patch({ price: +e.target.value })}
              />
            </label>
            <label className="field">
              {t('السعر قبل التخفيض (اختياري)', 'Original price (optional)')}
              <input
                className="control"
                min={0}
                type="number"
                value={c.before || ''}
                placeholder="0"
                onChange={(e) => patch({ before: +e.target.value })}
              />
            </label>
          </div>
          <p className="sub">
            {t('اترك السعر صفرًا لنشر الكورس مجانًا.', 'Set the price to zero for a free course.')}
          </p>
        </div>
      )}
      {step === 3 && <PublishSummary c={c} preview={() => submit(!!existing?.published, true)} />}
      <div className="between flex-wrap pt-4 border-t">
        <Button variant="outline" onClick={() => go(step - 1)} disabled={step === 0}>
          <ArrowRight className="mirror" />
          {t('السابق', 'Back')}
        </Button>
        {step < 3 ? (
          <Button onClick={() => go(step + 1)}>
            {t('التالي', 'Next')}
            <ArrowLeft className="mirror" />
          </Button>
        ) : (
          <Button disabled={busy} onClick={() => submit(true)}>
            <UploadCloud />
            {t('نشر الكورس', 'Publish')}
          </Button>
        )}
      </div>
    </section>
  );
}
function PublishSummary({ c, preview }: { c: Course; preview: () => void }) {
  const { t, v, grade, num, money } = useApp();
  return (
    <div className="stack">
      <div className="row gap-4 flex-wrap">
        <Image
          width={220}
          height={135}
          className="rounded-xl"
          src={'/images/course' + c.image + '.webp'}
          alt=""
        />
        <div>
          <h3 className="t3">{v(c.title)}</h3>
          <p className="sub my-2">
            {grade(c.grade)} · {num(lessons(c).length)} {t('دروس', 'lessons')}
          </p>
          <b className="text-primary">{money(c.price)}</b>
        </div>
      </div>
      <p>{v(c.summary)}</p>
      <Button variant="soft" onClick={preview}>
        <Eye />
        {t('حفظ ومعاينة كطالب', 'Save and preview as a student')}
      </Button>
      <p className="row sub">
        <BookOpenCheck size={18} />
        {t(
          'بعد النشر يظهر الكورس في الكتالوج ويتلقى الطلاب إشعارًا.',
          'Published courses appear in the catalog and notify students.',
        )}
      </p>
    </div>
  );
}
