'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CreditCard,
  FileText,
  Gift,
  MonitorPlay,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  UserRoundPlus,
} from 'lucide-react';
import { useApp } from './platform';
import { Button } from './ui/button';
import { Avatar, CourseCard } from './shared';
import { AboutSection, Leaderboard, Reviews } from './community';
import { HomeUpdates } from './blog';
import { HeroSection } from './hero-section';
import { formatStat, getSpecialty, heroStyleVars, portraitUrl } from '@/lib/specialties';
import { courseImage, grades, lessons, text } from '@/lib/model';
import { clock, cn } from '@/lib/utils';

function GradeChooser() {
  const { grade, t } = useApp();
  return (
    <section className="wrap grade-area" id="grades">
      <h2 className="grade-heading t2">
        {t('اختر صفك', 'Choose your')} <span>{t('الدراسي', 'year')}</span>
      </h2>
      <div className="grade-list">
        {grades.map((n, i) => (
          <Link key={n} className={`grade-card grade-${n}`} href={`/courses?grade=${n}`}>
            <Image
              className="grade-img"
              width="115"
              height="110"
              alt=""
              src={`/images/${['books', 'bulb', 'cap'][i]}.webp`}
              unoptimized
            />
            <div>
              <h3>{grade(n)}</h3>
              <span>{t('تصفّح الكورسات', 'Explore courses')}</span>
            </div>
            <div className="grade-arrow">
              <ArrowLeft className="mirror" size={21} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
function FeaturedCourses() {
  const { data, t } = useApp();
  const [popular, setPopular] = useState(false);
  const courses = data.courses.filter((c) => c.published);
  const list = popular ? [...courses].sort((a, b) => b.count - a.count) : courses;
  return (
    <section className="block-space bg-panel" id="featured">
      <div className="wrap">
        <div className="between flex-wrap gap-4 mb-7">
          <div className="tabs">
            <button className={cn('feature-tab', !popular && 'active')} onClick={() => setPopular(false)}>
              {t('أحدث الكورسات', 'Latest courses')}
            </button>
            <button className={cn('feature-tab', popular && 'active')} onClick={() => setPopular(true)}>
              {t('الأكثر طلبًا', 'Most popular')}
            </button>
          </div>
          <Link className="link" href="/courses">
            {t('عرض الكل', 'View all')} <ArrowLeft size={19} className="mirror" />
          </Link>
        </div>
        <div className="grid-cards">
          {list.slice(0, 3).map((c) => (
            <CourseCard course={c} key={c.id} />
          ))}
        </div>
        <TrialBanner />
      </div>
    </section>
  );
}
function TrialBanner() {
  const { data, t, v, grade } = useApp();
  const published = data.courses.filter((c) => c.published);
  const trialCourse = published.find((c) => c.id === 'electricity') || published[0];
  if (!trialCourse) return null;
  const trialLesson = lessons(trialCourse).find((l) => l.preview) || lessons(trialCourse)[0];
  const spec = getSpecialty(data.site.specialty);
  const isDefaultElec = trialCourse.id === 'electricity' && trialLesson?.id === 'electricity-0';
  const learnHref = `/learn/${trialCourse.id}${trialLesson ? `?lesson=${trialLesson.id}` : ''}`;

  return (
    <div className="trial-banner">
      {/* Decorative layered background */}
      <div className="trial-grid-bg" aria-hidden="true" />
      <div className="trial-glow trial-glow-a" aria-hidden="true" />
      <div className="trial-glow trial-glow-b" aria-hidden="true" />
      <svg className="trial-orbits" viewBox="0 0 1200 460" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <circle cx="960" cy="230" r="245" stroke="white" strokeOpacity=".12" strokeWidth="1.4" strokeDasharray="7 10" />
        <circle cx="960" cy="230" r="330" stroke="white" strokeOpacity=".07" strokeWidth="1.2" />
        <circle cx="110" cy="400" r="190" stroke="white" strokeOpacity=".08" strokeWidth="1.4" strokeDasharray="6 10" />
        <g className="trial-sparks">
          <path d="M580 68c9-1 11-4 12-12 1 8 4 11 12 12-8 1-11 4-12 12-1-8-3-11-12-12Z" fill="white" fillOpacity=".75" />
          <path d="M1125 96c6-1 8-3 9-9 1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9Z" fill="#ffd166" fillOpacity=".9" />
          <path d="M74 102v14M67 109h14" stroke="#ffd166" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
          <circle cx="515" cy="390" r="4.5" fill="#ffd166" fillOpacity=".8" />
          <circle cx="645" cy="128" r="3.5" fill="white" fillOpacity=".55" />
        </g>
      </svg>

      {/* Copy column */}
      <div className="trial-copy">
        <div className="trial-badge">
          <span className="trial-badge-dot" aria-hidden="true" />
          <Gift size={16} />
          <span>{t('جرّب قبل ما تشترك', 'Try before you enroll')}</span>
          <span className="trial-badge-chip">{t('مجاني ١٠٠٪', '100% FREE')}</span>
        </div>

        <h2 className="trial-title">
          <span className="inline-block">{t('أول درس عليك؟', 'First lesson on you?')}</span>{' '}
          <span className="trial-highlight">
            {t('ده علينا!', 'It’s on me!')}
            <svg preserveAspectRatio="none" aria-hidden="true" viewBox="0 0 260 20">
              <path
                d="M3 14C62 2 174-2 255 13Q262 17 253 18C168 6 70 8 6 18C1 19-1 16 3 14Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </h2>

        <p className="trial-desc">
          {isDefaultElec
            ? t(
                'ابدأ بمقدمة في التيار الكهربي، من غير تسجيل أو دفع — وشوف بنفسك طريقة الشرح قبل ما تاخد قرارك.',
                'Start with an introduction to electric current — no sign-up, no payment. Experience the teaching style first.',
              )
            : t(
                `ابدأ بدرس «${trialLesson ? trialLesson.title.ar : trialCourse.title.ar}»، من غير تسجيل أو دفع — وشوف بنفسك طريقة الشرح.`,
                `Start with “${trialLesson ? trialLesson.title.en : trialCourse.title.en}” — no sign-up or payment required.`,
              )}
        </p>

        <div className="trial-perks">
          <span>
            <ShieldCheck size={16} />
            {t('بدون تسجيل', 'No sign-up')}
          </span>
          <span>
            <MonitorPlay size={16} />
            {t('جودة HD واضحة', 'Crisp HD video')}
          </span>
          <span>
            <FileText size={16} />
            {t('ملخص PDF مجاني', 'Free PDF notes')}
          </span>
        </div>

        <div className="trial-actions">
          <Button variant="accent" size="lg" className="trial-cta" asChild>
            <Link href={learnHref}>
              <Play size={19} fill="currentColor" />
              {t('شاهد الدرس مجانًا', 'Watch free lesson')}
            </Link>
          </Button>
          <Link href={`/courses/${trialCourse.id}`} className="trial-secondary">
            {t('تصفّح المنهج', 'View syllabus')}
            <ArrowLeft size={17} className="mirror" />
          </Link>
        </div>

        <div className="trial-proof">
          <div className="trial-faces">
            {[0, 1, 4, 2].map((i) => (
              <Avatar key={i} id={i} size={30} />
            ))}
          </div>
          <span>
            <b dir="ltr">{formatStat(trialCourse.count)}</b>{' '}
            {t('طالب جرّبوا الدرس المجاني', 'students tried this free lesson')}
          </span>
        </div>
      </div>

      {/* Interactive video player showcase */}
      <div className="trial-stage">
        <div className="trial-backdrop" aria-hidden="true" />
        <Image
          src={spec.icon}
          alt=""
          width={spec.iconW}
          height={spec.iconH}
          unoptimized
          className="trial-float-icon"
          aria-hidden="true"
        />

        <Link href={learnHref} className="trial-media" aria-label={t('تشغيل الدرس المجاني', 'Play free lesson')}>
          <Image
            alt={v(trialCourse.title)}
            width={628}
            height={348}
            src={courseImage(trialCourse)}
            className="trial-thumb"
          />
          <div className="trial-vignette" aria-hidden="true" />

          <div className="trial-topbar">
            <span className="trial-live-pill">
              <i aria-hidden="true" />
              {t('درس مجاني', 'Free preview')}
            </span>
            <span className="trial-meta-pill" dir="ltr">
              <Clock3 size={13} />
              {clock(trialLesson?.seconds || 30)} · HD
            </span>
          </div>

          <span className="trial-play" aria-hidden="true">
            <i className="trial-ripple" />
            <i className="trial-ripple trial-ripple-2" />
            <Play size={26} fill="currentColor" />
          </span>

          <div className="trial-bar">
            <div className="trial-progress" dir="ltr" aria-hidden="true">
              <span />
            </div>
            <div className="trial-bar-info">
              <div className="min-w-0">
                <b className="block truncate">{trialLesson ? v(trialLesson.title) : v(trialCourse.title)}</b>
                <small className="block truncate">
                  {grade(trialCourse.grade)} · {v(trialCourse.title)}
                </small>
              </div>
              <span className="trial-bar-spark" aria-hidden="true">
                <Sparkles size={15} />
              </span>
            </div>
          </div>
        </Link>

        <div className="trial-float-teacher" aria-hidden="true">
          <Image
            src={portraitUrl(data.site)}
            alt=""
            width={40}
            height={40}
            unoptimized
            className="trial-teacher-img"
          />
          <div>
            <b>{v(data.site.name)}</b>
            <small>
              <Star size={11} className="text-award fill-current" />
              <bdi dir="ltr">{data.site.rating || '4.9'}/5</bdi> · {t('شرح مباشر', 'Full lesson')}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}
function Join() {
  const { data, t, v, num, money } = useApp();
  return (
    <section id="pricing" className="block-space bg-panel">
      <div className="wrap">
        <h2 className="t2 text-center">{t('إزاي تشترك؟', 'How to enroll')}</h2>
        <div className="join-steps">
          {[
            {
              icon: UserRoundPlus,
              title: t('أنشئ حسابك', 'Create an account'),
              copy: t('سجّل بياناتك واختر صفك الدراسي.', 'Enter your details and select your year.'),
            },
            {
              icon: BookOpenCheck,
              title: t('اختر الكورس', 'Pick your course'),
              copy: t('راجع المحتوى وشاهد الدرس المجاني.', 'Review the curriculum and try the free lesson.'),
            },
            {
              icon: CreditCard,
              title: t('ادفع وابدأ التعلّم', 'Pay and start learning'),
              copy: t('اختر وسيلة الدفع المناسبة وابدأ فورًا.', 'Choose a payment method and get started.'),
            },
          ].map((s, i) => (
            <div key={s.title}>
              <div className="ico">
                <s.icon />
                <span>{num(i + 1)}</span>
              </div>
              <h3 className="t4 mt-3">{s.title}</h3>
              <p className="sub">{s.copy}</p>
            </div>
          ))}
        </div>
        <h2 className="t2 text-center mb-8">{t('الأسعار والباقات', 'Plans & pricing')}</h2>
        <div className="grid-cards">
          {data.packs.map((p) => (
            <article key={p.id} className={cn('card stack padded', p.featured && 'border-primary border-2')}>
              <div className="between">
                <h3 className="t3">{v(p.name)}</h3>
                {p.featured && <span className="badge yellow">{t('الأكثر طلبًا', 'Popular')}</span>}
              </div>
              <p className="sub">{v(p.description)}</p>
              <strong className="text-3xl text-primary font-extrabold">{money(p.price)}</strong>
              <div className="stack gap-2 mb-4">
                {p.courses.map((id) => {
                  const course = data.courses.find((c) => c.id === id);
                  return (
                    course && (
                      <Link className="row text-sm hover:text-primary" href={`/courses/${id}`} key={id}>
                        <CheckCircle2 className="text-success" size={18} />
                        {v(course.title)}
                      </Link>
                    )
                  );
                })}
              </div>
              <Button asChild variant={p.featured ? 'default' : 'outline'} className="mt-auto">
                <Link href={`/checkout/${p.courses[0]}?pack=${p.id}`}>
                  {t('اشترك الآن', 'Enroll now')}
                  <ArrowLeft className="mirror" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
const faq = [
  [
    text('هل أقدر أجرّب الشرح قبل الاشتراك؟', 'Can I try a lesson before enrolling?'),
    text(
      'طبعًا، أول درس من كل كورس متاح مجانًا. افتح تفاصيل الكورس واضغط على الدرس المجاني، من غير ما تحتاج تعمل حساب.',
      'Yes. Open the course and play the first lesson for free without creating an account.',
    ),
  ],
  [
    text('ما طرق الدفع المتاحة؟', 'How can I pay?'),
    text(
      'يمكنك الدفع بالبطاقة أو فوري، أو رفع إيصال تحويل فودافون كاش أو إنستا باي للمراجعة، أو استخدام كود اشتراك السنتر. جميع العمليات تجريبية الآن.',
      'Choose card, Fawry, an access code, or upload a receipt for Vodafone Cash or InstaPay. Payments are simulated in this demo.',
    ),
  ],
  [
    text('هل يمكنني إعادة مشاهدة الدروس؟', 'Can I replay lessons?'),
    text(
      'نعم، تقدر ترجع للدروس المشترك فيها من «كورساتي» في أي وقت. هنحفظ آخر نقطة توقفت عندها.',
      'Yes. Return to My courses to replay a lesson or pick up where you left off.',
    ),
  ],
  [
    text('إزاي أسأل المدرس عن نقطة مش واضحة؟', 'How do I ask a question?'),
    text(
      'افتح تبويب «أسئلة وأجوبة» داخل الدرس واكتب سؤالك. هتلاقي الرد في نفس المكان.',
      'Post in the lesson Q&A tab. Your teacher can respond in the same thread.',
    ),
  ],
  [
    text('متى أحصل على الشهادة؟', 'When do I earn a certificate?'),
    text(
      'عند إكمال كل الدروس المطلوبة تظهر الشهادة في حسابك، وتقدر تحملها أو تشارك رابط التحقق.',
      'Finish all required lessons to unlock a downloadable certificate and public verification link.',
    ),
  ],
];
export function Home() {
  const { t, v, data } = useApp();
  const vars = heroStyleVars(data.site) as React.CSSProperties;
  return (
    <main style={vars}>
      <HeroSection />
      <GradeChooser />
      <FeaturedCourses />
      <AboutSection />
      <Leaderboard />
      <Reviews />
      <HomeUpdates />
      <Join />
      <section className="wrap block-space max-w-[820px]" id="faq">
        <h2 className="t2 text-center mb-8">{t('أسئلة شائعة', 'Frequently asked questions')}</h2>
        <Accordion.Root className="stack gap-3" type="single" collapsible>
          {faq.map(([q, a], i) => (
            <Accordion.Item key={i} value={String(i)} className="card px-5">
              <Accordion.Header>
                <Accordion.Trigger className="between w-full py-5 text-start font-bold">
                  {v(q)}
                  <ChevronDown size={20} className="turn text-primary" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="fold">
                <p className="pb-5 text-muted">{v(a)}</p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
        <p className="text-center mt-6 text-body">
          {t('لسه عندك سؤال؟', 'Still have questions?')}{' '}
          <Link href="/contact" className="link">
            {t('تواصل معنا', 'Contact us')}
          </Link>
        </p>
      </section>
    </main>
  );
}
