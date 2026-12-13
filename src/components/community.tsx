'use client';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ChevronLeft, ChevronRight, GraduationCap, Trophy } from 'lucide-react';
import { useState } from 'react';
import { useApp } from './platform';
import { Avatar, Stars } from './shared';
import { Button } from './ui/button';
import { points, studentName, text } from '@/lib/model';
import { formatStat, getSpecialty, portraitUrl } from '@/lib/specialties';
import { cn } from '@/lib/utils';

export function AboutSection({ full = false }: { full?: boolean }) {
  const {
    data: { site },
    v,
    t,
  } = useApp();
  const spec = getSpecialty(site.specialty);
  return (
    <section
      className="wrap block-space grid gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16 items-center"
      id="about"
    >
      <div className="relative overflow-hidden rounded-[24px] bg-tint h-80 lg:h-96">
        <div className="absolute bg-primary/20 aspect-square w-[80%] rounded-full top-[15%] start-[10%]" />
        {site.portrait ? (
          <Image
            src={portraitUrl(site)}
            className={
              site.portraitCutout
                ? 'absolute bottom-0 h-[96%] left-1/2 -translate-x-1/2 w-auto max-w-[92%] object-contain object-bottom'
                : 'absolute inset-0 w-full h-full object-cover object-top'
            }
            width={605}
            height={900}
            alt={v(site.name)}
            unoptimized
          />
        ) : (
          <picture>
            <source media="(max-width: 767px)" srcSet="/images/teacher-mobile.webp" />
            <Image
              src="/images/teacher.webp"
              className="absolute top-6 h-[135%] left-1/2 -translate-x-1/2 w-auto"
              width={605}
              height={1041}
              alt={v(site.name)}
              unoptimized
            />
          </picture>
        )}
        <Image
          className="absolute end-[9%] top-[18%] w-[18%] h-auto -rotate-12"
          src={spec.icon}
          alt=""
          width={spec.iconW}
          height={spec.iconH}
          unoptimized
        />
      </div>
      <div>
        <div className="badge mb-3">
          <GraduationCap size={19} />
          {t('عن المدرس', 'Your teacher')}
        </div>
        <h2 className="t2">{v(site.name)}</h2>
        <p className="mt-4 text-body text-lg leading-[2]">{v(site.about)}</p>
        <div className="grid grid-cols-3 gap-4 my-7">
          {[
            [formatStat(site.experience), t('سنة خبرة', 'Years teaching')],
            [formatStat(site.studentsCount), t('طالب وطالبة', 'Students')],
            [`${site.rating || '4.9'}/5`, t('تقييم الطلاب', 'Average rating')],
          ].map(([value, label]) => (
            <div key={label}>
              <bdi
                dir="ltr"
                className="font-extrabold block text-start text-primary text-xl lg:text-[28px] w-fit"
              >
                {value}
              </bdi>
              <span className="sub">{label}</span>
            </div>
          ))}
        </div>
        <Button asChild variant={full ? 'default' : 'outline'}>
          <Link href={full ? '/contact' : '/about'}>
            {full ? t('تواصل معي', 'Contact me') : t('اعرف أكتر', 'More about me')}
            <ArrowLeft className="mirror" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
export function Leaderboard({ compact = false }: { compact?: boolean }) {
  const { data, t, num, lang, grade } = useApp();
  const students = data.students
    .filter((s) => s.active && points(s) > 0)
    .sort((a, b) => points(b) - points(a))
    .slice(0, compact ? 6 : 3);
  return (
    <section className={compact ? '' : 'bg-wash py-14'}>
      <div className={compact ? '' : 'wrap'}>
        <h2 className={cn('row mb-6', compact ? 't3' : 't2 justify-center')}>
          <Trophy className="text-award" />
          {t('أوائل الطلاب', 'Top students')}
        </h2>
        <div className={compact ? 'stack gap-2' : 'grid-cards'}>
          {students.map((s, i) => (
            <div key={s.id} className={cn('between', compact ? 'py-3 border-b' : 'card p-5')}>
              <div className="row">
                <b className="text-muted">{num(i + 1)}</b>
                <Avatar id={s.id === 'demo' ? 0 : (Number(s.id.slice(-1)) % 5) + 1 || 0} />
                <div>
                  <b>{studentName(s, lang)}</b>
                  <p className="sub">{grade(s.grade)}</p>
                </div>
              </div>
              <span className="badge yellow">
                {num(points(s))} {t('نقطة', 'pts')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
const reviews = [
  {
    face: 1,
    name: text('سلمى حسن', 'Salma Hassan'),
    grade: 3,
    body: text(
      'المسائل اللي كانت بتاخد مني وقت بقيت أعرف أبدأ فيها منين. شرحك لقانون أوم بالذات فرّق معايا جدًا.',
      'I used to get stuck just starting a problem. The way you explained Ohm’s law really made it click for me.',
    ),
  },
  {
    face: 2,
    name: text('يوسف خالد', 'Youssef Khaled'),
    grade: 2,
    body: text(
      'أحسن حاجة الاختبار بعد الدرس. بعرف أنا غلطت في إيه وبرجع للجزء ده قبل ما أبدأ حاجة جديدة.',
      'I love the quiz after each lesson. I can see exactly what went wrong and review it before moving on.',
    ),
  },
  {
    face: 7,
    name: text('أ. هناء عادل', 'Hanaa Adel'),
    grade: 0,
    body: text(
      'قدرت أتابع درجات ابني وأعرف هو وصل لفين من غير ما أحتاج أسأله كل يوم. شكرًا على المتابعة والاهتمام.',
      'I could follow my son’s results and see his progress without asking him every day. Thank you for the care.',
    ),
  },
  {
    face: 3,
    name: text('مريم علي', 'Mariam Ali'),
    grade: 1,
    body: text(
      'فكرة إن كل قانون له مثال من حياتنا خلتني أحب الفيزياء، وأخيرًا بطلت أحفظ القوانين من غير فهم.',
      'Every formula comes with a real-world example. I’ve finally stopped memorizing physics without understanding it.',
    ),
  },
  {
    face: 4,
    name: text('أحمد شريف', 'Ahmed Sherif'),
    grade: 3,
    body: text(
      'بذاكر من الموبايل وأنا راجع من المدرسة، وكل مرة الدرس بيفتح على نفس اللحظة اللي وقفت فيها.',
      'I study on my phone after school. My lessons always pick up right where I paused them.',
    ),
  },
];
export function Reviews({ course }: { course?: string }) {
  const { grade, t, v, data } = useApp();
  const [index, setIndex] = useState(0);
  const all = [
    ...data.posts
      .filter((p) => p.kind === 'review' && !p.hidden && (!course || p.course === course))
      .map((p) => ({
        face: 0,
        name: text(p.name),
        grade: data.students.find((s) => s.id === p.author)?.grade || 3,
        body: p.content,
        rating: p.rating,
      })),
    ...reviews.map((r) => ({ ...r, rating: 5 })),
  ];
  const cards = [0, 1, 2].map((k) => all[(k + index) % all.length]);
  return (
    <section className={course ? '' : 'block-space wrap'} id="reviews">
      <div className="between mb-7">
        <h2 className={course ? 't3' : 't2'}>
          {course
            ? t('تقييمات الكورس', 'Course reviews')
            : t('آراء الطلاب وأولياء الأمور', 'Students & parents')}
        </h2>
        <div className="row">
          <Button
            variant="outline"
            size="icon"
            aria-label={t('السابق', 'Previous')}
            onClick={() => setIndex((index + all.length - 1) % all.length)}
          >
            <ChevronRight className="mirror" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={t('التالي', 'Next')}
            onClick={() => setIndex((index + 1) % all.length)}
          >
            <ChevronLeft className="mirror" />
          </Button>
        </div>
      </div>
      <div className={course ? 'stack' : 'grid-cards'}>
        {cards.map((r) => (
          <article
            key={r.name.ar + r.body.ar}
            className={cn('card stack items-start', course ? 'p-5' : 'padded')}
          >
            <Stars count={r.rating} />
            <p className="text-body leading-[2] mb-2 break-words max-w-full">«{v(r.body)}»</p>
            <div className="row gap-3 mt-auto">
              <Avatar id={r.face} />
              <div>
                <b>{v(r.name)}</b>
                <p className="sub">{r.grade ? grade(r.grade) : t('ولي أمر', 'Parent')}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
