
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { CourseDetails } from '@/components/course-details';
import { snapshot } from '@/lib/read';
import { pickCourse } from '@/lib/model';

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const data = await snapshot();
  const c = pickCourse(data, id);
  if (!c) return { title: 'الكورس | Course' };
  const lang = (await cookies()).get('language')?.value === 'en' && data.site.english ? 'en' : 'ar';
  return {
    title: c.title[lang],
    description: c.summary[lang],
    openGraph: { type: 'website', title: c.title[lang], description: c.summary[lang] },
    robots: { index: c.published },
  };
}
export default async function CoursePage({ params }: Props) {
  const { id } = await params;
  const data = await snapshot();
  const c = pickCourse(data, id);
  if (!c) return <CourseDetails id={id} />;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.title.ar,
    description: c.summary.ar,
    inLanguage: 'ar',
    provider: { '@type': 'Person', name: data.site.name.ar },
    offers: { '@type': 'Offer', priceCurrency: 'EGP', price: c.price },
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <CourseDetails id={id} />
    </>
  );
}
