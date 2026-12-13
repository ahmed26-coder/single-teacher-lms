import { Home } from '@/components/home';
import { snapshot } from '@/lib/read';
import { getSpecialty, portraitUrl, resolveSubject } from '@/lib/specialties';
import './home.css';

export default async function HomePage() {
  const { site } = await snapshot();
  const spec = getSpecialty(site.specialty);
  const subject = resolveSubject(site);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name.ar,
    jobTitle: spec.id === 'custom' ? `مدرس ${subject.ar}` : spec.jobTitle.ar,
    description: site.description.ar,
    knowsAbout: [subject.en, 'Education'],
  };
  return (
    <>
      {site.portrait ? (
        <link rel="preload" as="image" href={portraitUrl(site)} fetchPriority="high" />
      ) : (
        <>
          <link
            rel="preload"
            as="image"
            href="/images/teacher-mobile.webp"
            media="(max-width: 767px)"
            fetchPriority="high"
          />
          <link
            rel="preload"
            as="image"
            href="/images/teacher.webp"
            media="(min-width: 768px)"
            fetchPriority="high"
          />
        </>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <Home />
    </>
  );
}
