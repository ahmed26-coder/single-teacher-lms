'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  ChevronDown,
  Megaphone,
  Newspaper,
  Search,
} from 'lucide-react';
import { useApp } from './platform';
import { Button } from './ui/button';
import { Crumbs, Empty } from './shared';
import { RichText } from './editor';
import { getSpecialty } from '@/lib/specialties';
import type { Post } from '@/lib/model';
import { cn, trimSearch } from '@/lib/utils';
import './blog.css';

const minutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 180));

function useUpdates() {
  const { data } = useApp();
  return data.posts
    .filter((p) => (p.kind === 'article' || p.kind === 'announcement') && !p.hidden)
    .sort((a, b) => b.date.localeCompare(a.date));
}

function UpdateCard({
  post,
  expanded,
  onToggle,
  full,
}: {
  post: Post;
  expanded: boolean;
  onToggle: () => void;
  full: boolean;
}) {
  const { t, v, date, data } = useApp();
  const spec = getSpecialty(data.site.specialty);
  const isArticle = post.kind === 'article';
  const body = v(post.content);
  const long = body.length > 420;
  return (
    <article className={cn('update-card', isArticle ? 'is-article' : 'is-news')} id={`post-${post.id}`}>
      <div className="update-top">
        <span className={cn('update-kind', isArticle ? 'tone-article' : 'tone-news')}>
          {isArticle ? <Newspaper size={14} /> : <Megaphone size={14} />}
          {isArticle ? t('مقال', 'Article') : t('إعلان', 'Announcement')}
        </span>
        <span className="update-date">
          <CalendarDays size={13} />
          {date(post.date)}
        </span>
      </div>
      <h2 className="update-title">{post.title ? v(post.title) : t('تحديث جديد', 'New update')}</h2>
      <div className={cn('update-body', !expanded && long && 'clamped')}>
        <RichText value={body} />
      </div>
      <div className="update-foot">
        <span className="update-meta">
          {isArticle ? (
            <>
              <span dir="ltr">{minutes(body)}</span> {t('دقائق قراءة', 'min read')}
            </>
          ) : (
            <>
              <Bell size={13} /> {t('يظهر أيضاً في إشعارات الطلاب', 'Also shown in student notifications')}
            </>
          )}
        </span>
        {long && full && (
          <button type="button" className="link text-sm" onClick={onToggle} aria-expanded={expanded}>
            {expanded ? t('إخفاء', 'Show less') : t('اقرأ المزيد', 'Read more')}
            <ChevronDown size={16} className={cn('turn', expanded && 'rotate-180')} />
          </button>
        )}
      </div>
      {!full && isArticle && (
        <div className="update-illo" aria-hidden="true">
          <span style={{ background: spec.palette.halo }} />
        </div>
      )}
    </article>
  );
}

/** Homepage strip: latest articles + announcements from the teacher dashboard. */
export function HomeUpdates() {
  const { t, v } = useApp();
  const updates = useUpdates().slice(0, 3);
  if (!updates.length) return null;

  return (
    <section className="wrap block-space" id="updates">
      <div className="between flex-wrap gap-3 mb-6">
        <div>
          <span className="badge mb-2">
            <Newspaper size={15} />
            {t('آخر الأخبار والإعلانات', 'Latest news & articles')}
          </span>
          <h2 className="t2">{t('من المدوّنة', 'From the blog')}</h2>
          <p className="sub mt-1">
            {t(
              'نصائح دراسية وإعلانات مهمة ينشرها المدرّس — تظهر هنا وفي صفحة المدوّنة وفي إشعارات الطلاب.',
              'Study tips and key announcements — shown here, on the blog and in student notifications.',
            )}
          </p>
        </div>
        <Link href="/blog" className="link">
          {t('كل المقالات', 'All articles')} <ArrowLeft size={18} className="mirror" />
        </Link>
      </div>
      <div className="grid-cards">
        {updates.map((u) => (
          <Link key={u.id} href={`/blog#post-${u.id}`} className="home-update-card">
            <span className={cn('update-kind', u.kind === 'article' ? 'tone-article' : 'tone-news')}>
              {u.kind === 'article' ? <Newspaper size={14} /> : <Megaphone size={14} />}
              {u.kind === 'article' ? t('مقال', 'Article') : t('إعلان', 'Announcement')}
            </span>
            <h3 className="t3 line-clamp-2">{u.title ? v(u.title) : t('تحديث جديد', 'New update')}</h3>
            <p className="sub line-clamp-3">
              <RichText value={v(u.content)} />
            </p>
            <span className="link text-sm mt-auto">
              {t('اقرأ المزيد', 'Read more')} <ArrowLeft size={15} className="mirror" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Public blog page: /blog */
export function BlogPage() {
  const { t, v, lang } = useApp();
  const updates = useUpdates();
  const [tab, setTab] = useState<'all' | 'article' | 'announcement'>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string>('');

  const list = updates
    .filter((u) => tab === 'all' || u.kind === tab)
    .filter((u) =>
      trimSearch(`${u.title?.[lang] || ''} ${u.content[lang]}`).includes(trimSearch(q)),
    );
  const articles = updates.filter((u) => u.kind === 'article').length;
  const news = updates.length - articles;

  return (
    <main className="page">
      <div className="wrap max-w-[900px]">
        <Crumbs items={[[t('المدوّنة والأخبار', 'Blog & news')]]} />
        <header className="blog-head">
          <span className="badge">
            <Newspaper size={15} />
            {t('المدوّنة والأخبار', 'Blog & news')}
          </span>
          <h1 className="t1 mt-3">
            {t('مقالات وإعلانات', 'Articles &')} <span className="text-primary">{t('المدرّس', 'announcements')}</span>
          </h1>
          <p className="sub mt-2">
            {t(
              'نصائح للمذاكرة، ومراجعات، وإعلانات المواعيد المهمة — كل ما ينشره المدرّس من لوحة التحكم يظهر هنا.',
              'Study tips, revision guides and important dates — everything the teacher publishes appears here.',
            )}
          </p>
        </header>

        <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="tabs">
            <button type="button" className={cn('tab text-sm', tab === 'all' && 'active')} onClick={() => setTab('all')}>
              {t('الكل', 'All')} ({updates.length})
            </button>
            <button
              type="button"
              className={cn('tab text-sm', tab === 'article' && 'active')}
              onClick={() => setTab('article')}
            >
              {t('المقالات', 'Articles')} ({articles})
            </button>
            <button
              type="button"
              className={cn('tab text-sm', tab === 'announcement' && 'active')}
              onClick={() => setTab('announcement')}
            >
              {t('الإعلانات', 'Announcements')} ({news})
            </button>
          </div>
          <label className="control row w-full sm:w-64">
            <Search size={17} className="text-muted" />
            <input
              type="search"
              className="outline-none w-full"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('ابحث في المقالات…', 'Search posts…')}
              aria-label={t('بحث', 'Search')}
            />
          </label>
        </div>

        {list.length ? (
          <div className="stack gap-4">
            {list.map((u) => (
              <UpdateCard
                key={u.id}
                post={u}
                full
                expanded={open === u.id}
                onToggle={() => setOpen(open === u.id ? '' : u.id)}
              />
            ))}
          </div>
        ) : (
          <Empty icon={Newspaper} title={t('لا توجد مقالات أو إعلانات بعد', 'No posts yet')}>
            <p className="sub">
              {t(
                'يمكن للمدرّس نشر مقال أو إعلان من لوحة التحكم ← محتوى الموقع.',
                'The teacher can publish from Dashboard → Site content.',
              )}
            </p>
            <Button asChild>
              <Link href="/courses">{t('تصفح الكورسات', 'Browse courses')}</Link>
            </Button>
          </Empty>
        )}
      </div>
    </main>
  );
}
