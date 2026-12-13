'use client';
import { useState } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';
import { BookOpen, Grid2X2, List, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { grades } from '@/lib/model';
import { cn, trimSearch } from '@/lib/utils';
import { Button } from './ui/button';
import { useApp } from './platform';
import { CourseCard, Crumbs, Empty } from './shared';

export function Catalog() {
  const { t, v, num, data, grade } = useApp();
  const [open, setOpen] = useState(false);
  const params = useSearchParams();
  const path = usePathname();
  const get = (k: string) => params.get(k) || '';
  const change = (k: string, s: string) => {
    const n = new URLSearchParams(params.toString());
    if (s) n.set(k, s);
    else n.delete(k);
    window.history.replaceState(null, '', path + (n.size ? `?${n}` : ''));
  };
  const reset = () => window.history.replaceState(null, '', path);
  const sorted = data.courses.filter(
    (c) =>
      c.published &&
      (!get('grade') || c.grade === +get('grade')) &&
      (!get('term') || c.term === +get('term')) &&
      (!get('unit') || c.unit === +get('unit')) &&
      (!get('price') || (get('price') === 'free' ? c.price === 0 : c.price > 0)) &&
      trimSearch(
        [
          c.title.ar,
          c.title.en,
          c.summary.ar,
          c.summary.en,
          ...c.chapters.flatMap((s) => s.lessons.map((l) => v(l.title))),
        ].join(' '),
      ).includes(trimSearch(get('q'))),
  );
  if (get('sort') === 'popular') sorted.sort((a, b) => b.count - a.count);
  if (get('sort') === 'top') sorted.sort((a, b) => b.rating - a.rating);
  if (get('sort') === 'asc') sorted.sort((a, b) => a.price - b.price);
  if (get('sort') === 'desc') sorted.sort((a, b) => b.price - a.price);
  const list = get('view') === 'list';
  const filters = (
    <div className={cn('gap-3 flex-wrap lg:flex lg:flex-row', open ? 'flex' : 'hidden')}>
      <label className="field flex-1">
        {t('الصف الدراسي', 'School year')}
        <select
          className="control min-w-44"
          value={get('grade')}
          onChange={(e) => change('grade', e.target.value)}
        >
          <option value="">{grade(0)}</option>
          {grades.map((g) => (
            <option key={g} value={g}>
              {grade(g)}
            </option>
          ))}
        </select>
      </label>
      <label className="field flex-1">
        {t('الترم', 'Term')}
        <select
          className="control min-w-36"
          value={get('term')}
          onChange={(e) => change('term', e.target.value)}
        >
          <option value="">{t('كل الترمات', 'All terms')}</option>
          <option value="1">{t('الترم الأول', 'First term')}</option>
          <option value="2">{t('الترم الثاني', 'Second term')}</option>
        </select>
      </label>
      <label className="field flex-1">
        {t('الوحدة', 'Unit')}
        <select
          className="control min-w-36"
          value={get('unit')}
          onChange={(e) => change('unit', e.target.value)}
        >
          <option value="">{t('كل الوحدات', 'All units')}</option>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option value={n} key={n}>
              {t('الوحدة', 'Unit')} {num(n)}
            </option>
          ))}
        </select>
      </label>
      <label className="field flex-1">
        {t('السعر', 'Price')}
        <select
          className="control min-w-32"
          value={get('price')}
          onChange={(e) => change('price', e.target.value)}
        >
          <option value="">{t('كل الأسعار', 'All prices')}</option>
          <option value="free">{t('مجاني', 'Free')}</option>
          <option value="paid">{t('مدفوع', 'Paid')}</option>
        </select>
      </label>
      <Button variant="soft" onClick={reset} className="self-end h-12">
        <RotateCcw />
        {t('إعادة ضبط', 'Reset')}
      </Button>
    </div>
  );
  return (
    <main className="page">
      <div className="wrap">
        <Crumbs items={[[t('الكورسات', 'Courses')]]} />
        <div className="between flex-wrap mb-7">
          <div>
            <h1 className="t1">
              {t('اكتشف', 'Explore')} <span className="text-primary">{t('الكورسات', 'courses')}</span>
            </h1>
            <p className="text-muted mt-1">
              {t(
                'اختَر صفك الدراسي وابدأ بالموضوع اللي محتاج تراجعه.',
                'Select your year and start with the topic you need.',
              )}
            </p>
          </div>
        </div>
        <div className="card stack p-4 md:p-6 mb-7">
          <div className="row gap-3">
            <label className="control row flex-1">
              <Search size={20} className="text-muted" />
              <input
                type="search"
                aria-label={t('ابحث في الكورسات', 'Search courses')}
                className="outline-none flex-1"
                value={get('q')}
                onChange={(e) => change('q', e.target.value)}
                placeholder={t('ابحث باسم الكورس أو الدرس', 'Search by course or lesson')}
              />
            </label>
            <Button
              variant={open ? 'default' : 'outline'}
              size="icon"
              className="lg:hidden"
              aria-expanded={open}
              aria-label={t('الفلاتر', 'Filters')}
              onClick={() => setOpen(!open)}
            >
              <SlidersHorizontal />
            </Button>
          </div>
          {filters}
          {!open && ['grade', 'term', 'unit', 'price'].some((k) => get(k)) && (
            <button className="link lg:hidden" onClick={reset}>
              <RotateCcw size={17} />
              {t('مسح الفلاتر', 'Clear filters')}
            </button>
          )}
        </div>
        <div className="between flex-wrap mb-6">
          <h2 className="t4">
            {get('grade') ? grade(+get('grade')) : t('كل الكورسات', 'All courses')}{' '}
            <span className="text-primary">({num(sorted.length)})</span>
          </h2>
          <div className="row">
            <select
              className="control w-fit min-h-11 py-2 text-sm"
              aria-label={t('ترتيب حسب', 'Sort by')}
              value={get('sort')}
              onChange={(e) => change('sort', e.target.value)}
            >
              <option value="">{t('الأحدث أولاً', 'Newest first')}</option>
              <option value="popular">{t('الأكثر طلبًا', 'Popular')}</option>
              <option value="top">{t('الأعلى تقييمًا', 'Top rated')}</option>
              <option value="asc">{t('الأقل سعرًا', 'Price: low')}</option>
              <option value="desc">{t('الأعلى سعرًا', 'Price: high')}</option>
            </select>
            <Button
              size="icon"
              variant={list ? 'ghost' : 'soft'}
              onClick={() => change('view', '')}
              aria-label={t('عرض شبكي', 'Grid')}
            >
              <Grid2X2 />
            </Button>
            <Button
              size="icon"
              variant={list ? 'soft' : 'ghost'}
              onClick={() => change('view', 'list')}
              aria-label={t('عرض قائمة', 'List')}
            >
              <List />
            </Button>
          </div>
        </div>
        <div className={list ? 'stack' : 'grid-cards'}>
          {sorted.map((c) => (
            <CourseCard course={c} key={c.id} list={list} />
          ))}
          {!sorted.length && (
            <Empty icon={BookOpen} title={t('لم نجد كورسات بهذه المواصفات', 'No matching courses')}>
              <p className="sub">{t('جرّب اسمًا آخر أو غيّر الفلاتر.', 'Try another name or filter.')}</p>
              <Button onClick={reset}>{t('عرض كل الكورسات', 'View all courses')}</Button>
            </Empty>
          )}
        </div>
      </div>
    </main>
  );
}
