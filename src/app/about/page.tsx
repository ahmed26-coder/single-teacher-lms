'use client';
import { RichText } from '@/components/editor';
import Link from 'next/link';
import { AboutSection, Reviews } from '@/components/community';
import { Crumbs, Tick } from '@/components/shared';
import { useApp } from '@/components/platform';
import { Button } from '@/components/ui/button';
import { resolveSubject } from '@/lib/specialties';
export default function About() {
  const { t, v, data } = useApp();
  const subject = resolveSubject(data.site);
  const posts = data.posts.filter((p) => p.kind === 'article' && !p.hidden);
  return (
    <main>
      <div className="wrap pt-7 -mb-12">
        <Crumbs items={[[t('عن المدرس', 'About')]]} />
      </div>
      <AboutSection full />
      <section className="block-space bg-wash">
        <div className="wrap grid md:grid-cols-2 gap-6 items-center">
          <div>
            <h1 className="t2">
              {t(`فكرتي في تدريس ${subject.ar}`, `How I teach ${subject.en.toLowerCase()}`)}
            </h1>
            <p className="mt-3 text-muted leading-loose">
              {t(
                'مهم بالنسبة لي إن الطالب يعرف ليه القانون بيشتغل، مش بس إزاي يستخدمه. كل درس بيبدأ بسؤال، وبعد الشرح بنحلّ أمثلة متنوعة قبل الاختبار.',
                'My priority is for students to know why a law works, not just how to use it. Each lesson starts with a question, then builds through examples before the quiz.',
              )}
            </p>
            <Button className="mt-6" asChild>
              <Link href="/learn/electricity">{t('جرّب أول درس', 'Try a lesson')}</Link>
            </Button>
          </div>
          <div className="card padded stack">
            <Tick>{t('شرح بصري بأمثلة من الحياة اليومية', 'Visual explanations from daily life')}</Tick>
            <Tick>{t('مذكرات مراجعة وتدريبات لكل درس', 'Notes and exercises for each lesson')}</Tick>
            <Tick>{t('اختبارات قصيرة مع التصحيح والتفسير', 'Short quizzes with explanations')}</Tick>
            <Tick>{t('متابعة مباشرة للأسئلة والواجبات', 'Direct support for questions and assignments')}</Tick>
          </div>
        </div>
      </section>
      {posts.length > 0 && (
        <section className="wrap stack pt-12">
          <div className="between flex-wrap gap-3">
            <h2 className="t2">{t('من المدوّنة', 'From the blog')}</h2>
            <Link href="/blog" className="link">
              {t('كل المقالات والإعلانات', 'All posts & announcements')}
            </Link>
          </div>
          {posts.slice(0, 3).map((p) => (
            <article className="card padded" key={p.id}>
              <h3 className="t3">{p.title && v(p.title)}</h3>
              <p className="whitespace-pre-wrap mt-3">
                <RichText value={v(p.content)} />
              </p>
            </article>
          ))}
        </section>
      )}
      <Reviews />
    </main>
  );
}
