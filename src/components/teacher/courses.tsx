'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { BookOpen, CheckCircle2, Copy, Eye, FilePenLine, Layers, PencilLine, Search, Star, UsersRound } from 'lucide-react';
import { courseImage, lessons, progress } from '@/lib/model';
import { trimSearch } from '@/lib/utils';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Empty } from '../shared';
import { Stat } from '../dashboard';
import { Confirm, SelectGrade, Tabs, useSave } from './tools';

export function CourseManager() {
  const { data, t, v, money, num, grade } = useApp();
  const [filter, setFilter] = useState(0);
  const [year, setYear] = useState(0);
  const [search, setSearch] = useState('');
  const { save, busy } = useSave();

  const published = data.courses.filter((c) => c.published).length;
  const totalLessons = data.courses.reduce((s, c) => s + lessons(c).length, 0);

  const list = data.courses.filter(
    (c) =>
      (!filter || c.published === (filter === 1)) &&
      (!year || c.grade === year) &&
      trimSearch(c.title.ar + ' ' + c.title.en).includes(trimSearch(search)),
  );

  return (
    <div className="stack gap-5">
      <div className="board-metrics">
        <Stat icon={BookOpen} label={t('إجمالي الكورسات', 'Total courses')} value={num(data.courses.length)} />
        <Stat icon={CheckCircle2} tone="green" label={t('منشورة', 'Published')} value={num(published)} />
        <Stat icon={FilePenLine} tone="yellow" label={t('مسودات', 'Drafts')} value={num(data.courses.length - published)} />
        <Stat icon={Layers} tone="blue" label={t('إجمالي الدروس', 'Total lessons')} value={num(totalLessons)} />
      </div>

      <section className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <Tabs
          items={[t('الكل', 'All'), t('منشور', 'Published'), t('مسودة', 'Draft')]}
          onSelect={setFilter}
          selected={filter}
        />
        <div className="flex flex-wrap gap-2 flex-1 justify-end">
          <div className="w-full sm:w-48">
            <SelectGrade id={year} set={setYear} all />
          </div>
          <label className="control row w-full sm:w-64">
            <Search size={18} className="text-muted" />
            <input
              type="search"
              value={search}
              className="outline-none w-full"
              placeholder={t('البحث عن كورس…', 'Search courses…')}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>
      </section>

      {!list.length && <Empty title={t('لا توجد كورسات مطابقة', 'No matching courses')} />}
      <div className="stack gap-3">
        {list.map((c) => {
          const enrolled = data.students.filter((s) => s.courses.includes(c.id));
          const rev = data.orders
            .filter((o) => o.status === 'paid' && o.items.includes(c.id))
            .reduce((s, o) => s + Math.round(o.price / Math.max(1, o.items.length)), 0);
          const avgProg = enrolled.length
            ? Math.round(enrolled.reduce((s, u) => s + progress(c, u), 0) / enrolled.length)
            : 0;
          return (
            <article key={c.id} className="card p-4 between flex-wrap gap-4">
              <div className="row gap-4 min-w-0 flex-1">
                <Image
                  src={courseImage(c)}
                  alt=""
                  width={145}
                  height={100}
                  className="w-24 sm:w-36 rounded-xl aspect-[1.55] object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="row flex-wrap gap-1.5">
                    <span className={'badge text-xs ' + (c.published ? 'green' : 'yellow')}>
                      {c.published ? t('منشور', 'Published') : t('مسودة', 'Draft')}
                    </span>
                    <span className="badge text-xs">{grade(c.grade)}</span>
                    {c.gated && <span className="badge blue text-xs">{t('مشروط باختبار', 'Gated')}</span>}
                  </div>
                  <h2 className="t4 my-1 truncate">{v(c.title)}</h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span>
                      {num(lessons(c).length)} {t('دروس', 'lessons')}
                    </span>
                    <span className="row gap-1">
                      <UsersRound size={13} />
                      {num(enrolled.length)} {t('مشترك', 'enrolled')}
                    </span>
                    <span className="row gap-1">
                      <Star size={13} className="text-award fill-current" />
                      {num(c.rating)}
                    </span>
                    <span>
                      {t('إكمال:', 'Avg:')} {num(avgProg)}%
                    </span>
                    <b className="text-primary">{c.price ? money(c.price) : t('مجاني', 'Free')}</b>
                    <b className="text-success">
                      {t('إيراد:', 'Rev:')} {money(rev)}
                    </b>
                  </div>
                </div>
              </div>
              <div className="row flex-wrap gap-1.5">
                <Button size="sm" asChild variant="outline">
                  <Link href={`/courses/${c.id}`}>
                    <Eye size={16} />
                    {t('معاينة', 'Preview')}
                  </Link>
                </Button>
                <Button size="sm" asChild variant="outline">
                  <Link href={'/teacher/builder?edit=' + c.id}>
                    <PencilLine size={16} />
                    {t('تعديل', 'Edit')}
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() =>
                    void save('duplicateCourse', { id: c.id }, t('تم إنشاء نسخة كمسودة', 'Course duplicated as draft'))
                  }
                >
                  <Copy size={15} />
                  {t('نسخ', 'Duplicate')}
                </Button>
                <Confirm
                  label={c.published ? t('إلغاء النشر', 'Unpublish') : t('نشر', 'Publish')}
                  onConfirm={() => save('publish', { id: c.id })}
                >
                  {c.published
                    ? t(
                        'سيتوقف عرض الكورس للطلاب إلى أن تعيد نشره.',
                        'Students will lose access until you publish again.',
                      )
                    : t('سيصبح الكورس متاحًا في صفحة الكورسات.', 'This course will appear in the catalog.')}
                </Confirm>
                <Confirm
                  label={t('حذف', 'Delete')}
                  danger
                  disabled={data.courses.length <= 1}
                  onConfirm={() => save('deleteCourse', { id: c.id }, t('تم حذف الكورس', 'Course deleted'))}
                >
                  {t(
                    'سيتم حذف الكورس وأسئلته وواجباته وإزالته من اشتراكات الطلاب. لا يمكن التراجع.',
                    'This permanently removes the course, its questions, assignments and enrollments.',
                  )}
                </Confirm>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
