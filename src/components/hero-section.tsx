'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useAnimate as useCardMotion } from 'framer-motion/mini';
import { ArrowLeft, GraduationCap, Play, Trophy, UsersRound } from 'lucide-react';
import { useApp } from './platform';
import { Button } from './ui/button';
import { Avatar, Stars } from './shared';
import { SpecialtyDoodle, SpecialtyOrbit } from './hero-art';
import {
  formatStat,
  getSpecialty,
  heroStyleVars,
  portraitUrl,
  resolveHeadline,
  resolveHeroBadge,
  themeStyleVars,
} from '@/lib/specialties';
import type { Site } from '@/lib/model';
import { cn } from '@/lib/utils';

function Portrait({ site, preview }: { site: Site; preview: boolean }) {
  const [scope, animate] = useCardMotion<HTMLDivElement>();
  const { t, v } = useApp();
  const spec = getSpecialty(site.specialty);
  const customPhoto = !!site.portrait;
  const src = portraitUrl(site);

  function floatCard(event: React.PointerEvent<HTMLDivElement>, lifted: boolean) {
    if (preview || event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    void animate(event.currentTarget, { transform: `translateY(${lifted ? -5 : 0}px)` }, { duration: 0.22 });
  }

  return (
    <div className="hero-visual">
      <div className="portrait-stage" ref={scope}>
        <div className="portrait-halo" />
        <SpecialtyOrbit id={spec.id} />
        <SpecialtyDoodle
          id={spec.id}
          style={{
            width: spec.doodleWidth || '21%',
            transform: `rotate(${spec.doodleTilt ?? -11}deg)`,
          }}
        />
        <Image
          src={spec.icon}
          className="hero-atom"
          width={spec.iconW}
          height={spec.iconH}
          alt=""
          loading="eager"
          fetchPriority="low"
          unoptimized
          style={{
            width: spec.iconSize,
            transform: `rotate(${spec.iconTilt}deg)`,
          }}
        />
        {customPhoto || !site.portraitCutout ? (
          <Image
            src={src}
            className={site.portraitCutout ? 'hero-portrait-custom' : 'hero-portrait-framed'}
            alt={v(site.name)}
            width={640}
            height={900}
            loading="eager"
            fetchPriority={preview ? 'auto' : 'high'}
            decoding="sync"
            unoptimized
          />
        ) : (
          <picture>
            <source media="(max-width: 767px)" srcSet="/images/teacher-mobile.webp" />
            <Image
              src="/images/teacher.webp"
              className="hero-portrait"
              alt={v(site.name)}
              width={605}
              height={1041}
              loading="eager"
              fetchPriority={preview ? 'auto' : 'high'}
              decoding="sync"
              unoptimized
            />
          </picture>
        )}
        <div
          className="portrait-stat stat-people"
          onPointerEnter={(e) => floatCard(e, true)}
          onPointerLeave={(e) => floatCard(e, false)}
        >
          <span className="stat-symbol">
            <UsersRound />
          </span>
          <span>
            <b dir="ltr">{formatStat(site.studentsCount)}</b>
            <small>{t('طالب وطالبة', 'Students')}</small>
          </span>
        </div>
        <div
          className="portrait-stat stat-years"
          onPointerEnter={(e) => floatCard(e, true)}
          onPointerLeave={(e) => floatCard(e, false)}
        >
          <span className="stat-symbol">
            <Trophy />
          </span>
          <span>
            <b>
              <bdi dir="ltr">{formatStat(site.experience)}</bdi> {t('سنة', 'years')}
            </b>
            <small>{t('خبرة في التدريس', 'Teaching experience')}</small>
          </span>
        </div>
      </div>
    </div>
  );
}

export function HeroSection({
  site: overrideSite,
  preview = false,
  previewDark,
}: {
  site?: Site;
  preview?: boolean;
  previewDark?: boolean;
}) {
  const { v, t, data, lang, dark } = useApp();
  const site = overrideSite || data.site;
  const headline = v(resolveHeadline(site));
  const badge = v(resolveHeroBadge(site));
  const teacherName = v(site.name);
  const sizeClass =
    lang === 'ar'
      ? headline.length > 22 || teacherName.length > 20
        ? 'hero-title-sm'
        : headline.length > 15 || teacherName.length > 14
          ? 'hero-title-md'
          : ''
      : headline.length > 24 || teacherName.length > 21
        ? 'hero-title-sm'
        : headline.length > 19 || teacherName.length > 16
          ? 'hero-title-md'
          : '';

  const isDark = preview && typeof previewDark === 'boolean' ? previewDark : dark;
  const style = {
    ...heroStyleVars(site),
    ...(preview ? themeStyleVars(site, isDark) : {}),
  } as React.CSSProperties;

  const firstCourse = data.courses.find((c) => c.published)?.id || 'electricity';

  return (
    <section className={cn('home-hero', preview && 'hero-is-preview')} style={style} data-specialty={site.specialty}>
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <div className="hero-tag">
            <GraduationCap size={21} />
            {badge}
          </div>
          <h1 className={sizeClass}>
            <span className="hero-first">
              {headline}
              <svg viewBox="0 0 51 52" fill="none" aria-hidden="true">
                <path
                  d="M42 20 37 3M29 30 8 18M26 45 3 47"
                  stroke="currentColor"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <br />
            {t('مع', 'with')}{' '}
            <span className="hero-name">
              {teacherName}
              <svg preserveAspectRatio="none" aria-hidden="true" viewBox="0 0 387 25">
                <path
                  d="M2 17C82-3 253-7 380 16Q392 22 378 23C241 6 97 9 7 23C1 24-2 21 2 17Z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </h1>
          <p className="hero-intro">{v(site.hero)}</p>
          <div className="hero-actions">
            {preview ? (
              <>
                <span className="btn btn-brand btn-lg">
                  {t('تصفّح الكورسات', 'Browse courses')}
                  <ArrowLeft className="mirror" />
                </span>
                <span className="btn btn-outline btn-lg">
                  <span className="play-dot">
                    <Play size={13} fill="currentColor" />
                  </span>
                  {t('شاهد درسًا مجانيًا', 'Try a free lesson')}
                </span>
              </>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link href="/courses">
                    {t('تصفّح الكورسات', 'Browse courses')}
                    <ArrowLeft className="mirror" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href={`/learn/${firstCourse}`}>
                    <span className="play-dot">
                      <Play size={13} fill="currentColor" />
                    </span>
                    {t('شاهد درسًا مجانيًا', 'Try a free lesson')}
                  </Link>
                </Button>
              </>
            )}
          </div>
          <div className="social-proof">
            <div className="students-faces">
              {[0, 1, 4, 5, 2].map((i) => (
                <Avatar id={i} key={i} size={41} />
              ))}
            </div>
            <div className="social-detail">
              <div className="row">
                <Stars size={17} />
                <b dir="ltr">{site.rating || '4.9'}/5</b>
              </div>
              <span>{t('من تقييمات طلابنا', 'Based on student reviews')}</span>
            </div>
          </div>
        </div>
        <Portrait site={site} preview={preview} />
      </div>
    </section>
  );
}
