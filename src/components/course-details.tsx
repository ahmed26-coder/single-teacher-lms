'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Coupon } from './coupon';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  ArrowLeft,
  BookOpen,
  CirclePlay,
  Clock,
  Copy,
  FileCheck2,
  MessageCircleQuestion,
  Play,
  ShieldCheck,
  Star,
  UsersRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Button } from './ui/button';
import { Crumbs, CourseCard, Favorite, Forbidden, Tick } from './shared';
import { courseImage, lessons, nextLesson, pickCourse, type Course } from '@/lib/model';
import { portraitUrl } from '@/lib/specialties';
import { Curriculum } from './curriculum';
import { Reviews } from './community';

const VideoPlayer = dynamic(() => import('./video-player').then((m) => m.VideoPlayer), {
  ssr: false,
  loading: () => <div className="aspect-video rounded-2xl skeleton" />,
});
function Buy({ course: c }: { course: Course }) {
  const { me, act, t, v, num, money, data } = useApp();
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [checking, setChecking] = useState(false);
  const router = useRouter();
  const isStudent = data.role === 'student';
  const paid = isStudent && me?.courses.includes(c.id);
  const teacher = data.role === 'teacher';
  const pending = data.orders.find((o) => o.items.includes(c.id) && o.status === 'pending');
  const target = `/checkout/${c.id}${code ? `?code=${encodeURIComponent(code)}` : ''}`;
  const price = Math.round((c.price * (100 - discount)) / 100);
  return (
    <div id="buy" className="card padded stack h-fit lg:sticky lg:top-[calc(var(--nav)+22px)]">
      <div className="between">
        <span className="badge">
          <Award size={17} />
          {paid ? t('مشترك', 'Enrolled') : t('اشتراك الكورس', 'Course enrollment')}
        </span>
        <div className="row">
          <Favorite course={c} />
          <Button
            variant="outline"
            size="icon"
            aria-label={t('نسخ الرابط', 'Copy link')}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                toast.success(t('تم نسخ الرابط', 'Link copied'));
              } catch {
                toast.error(t('تعذّر نسخ الرابط', 'Could not copy link'));
              }
            }}
          >
            <Copy />
          </Button>
        </div>
      </div>
      <div className="row flex-wrap">
        <strong className="text-3xl font-extrabold text-primary">
          {price ? money(price) : t('مجاني', 'Free')}
        </strong>
        {(discount ? c.price : c.before) > price && (
          <s className="text-muted">{money(discount ? c.price : c.before)}</s>
        )}
      </div>
      {c.price > 0 && !paid && !teacher && !pending && (
        <Coupon
          onBusy={setChecking}
          onApply={(s, n) => {
            setCode(s);
            setDiscount(n);
          }}
        />
      )}
      <Button
        disabled={checking}
        size="lg"
        variant={paid || teacher ? 'default' : 'accent'}
        onClick={async () => {
          if (paid || teacher) {
            router.push(`/learn/${c.id}?lesson=${nextLesson(c, me).id}`);
            return;
          }
          if (pending) {
            router.push(`/success/${pending.id}`);
            return;
          }
          if (!isStudent) {
            router.push(`/login?next=${encodeURIComponent(target)}`);
            return;
          }
          if (!c.price) {
            if (await act('buy', { id: c.id, method: 'free' })) router.push(`/learn/${c.id}`);
            return;
          }
          router.push(target);
        }}
      >
        {teacher
          ? t('معاينة كطالب', 'Student preview')
          : paid
            ? t('متابعة التعلّم', 'Continue learning')
            : pending
              ? t('متابعة حالة الدفع', 'Track payment')
              : c.price
                ? t('اشترك الآن', 'Enroll now')
                : t('اشترك مجانًا', 'Enroll for free')}
        <ArrowLeft className="mirror" />
      </Button>
      <div className="row justify-center text-sm text-muted">
        <ShieldCheck size={17} />
        {t('دفع تجريبي بدون رسوم حقيقية', 'Demo checkout · no real charges')}
      </div>
      <div className="stack gap-3 text-sm border-t pt-4 text-body">
        <h2 className="t4 text-foreground">{t('الاشتراك يشمل', 'Included')}</h2>
        <span className="row">
          <BookOpen size={18} />
          {num(lessons(c).length)} {t('دروس مسجلة', 'video lessons')}
        </span>
        <span className="row">
          <FileCheck2 size={18} />
          {t('ملخصات وواجبات واختبارات', 'Notes, assignments & quizzes')}
        </span>
        <span className="row">
          <MessageCircleQuestion size={18} />
          {t('اسأل المدرس داخل كل درس', 'Lesson Q&A with your teacher')}
        </span>
        <span className="row">
          <Award size={18} />
          {t('شهادة إتمام باسمك', 'Personalized certificate')}
        </span>
      </div>
      <div className="row border-t pt-4 gap-3">
        <Image
          className="object-cover object-top rounded-full bg-tint w-12 h-12"
          unoptimized
          width={48}
          height={48}
          src={portraitUrl(data.site)}
          alt=""
        />
        <Link className="font-bold hover:text-primary" href="/about">
          {v(data.site.name)}
        </Link>
      </div>
    </div>
  );
}
export function CourseDetails({ id }: { id: string }) {
  const { t, v, data, grade, num } = useApp();
  const [play, setPlay] = useState(false);
  const course = pickCourse(data, id);
  if (!course) return <Forbidden />;
  const list = lessons(course);
  const first = list.find((l) => l.preview) || list[0];
  const similar = data.courses
    .filter((c) => c.id !== id && c.published)
    .sort((a, b) => Number(b.grade === course.grade) - Number(a.grade === course.grade))
    .slice(0, 3);
  return (
    <main className="page">
      <div className="wrap">
        <Crumbs items={[[t('الكورسات', 'Courses'), '/courses'], [v(course.title)]]} />
        <div className="grid grid-cols-1 gap-6 lg:gap-x-8 lg:grid-cols-[minmax(0,1.85fr)_minmax(330px,1fr)]">
          <div className="min-w-0 stack gap-5 lg:gap-6">
            <div>
              <div className="row flex-wrap">
                <span className="badge">{grade(course.grade)}</span>
                <span className="badge blue">
                  {t('الترم', 'Term')} {num(course.term)}
                </span>
                {!course.published && <span className="badge yellow">{t('مسودة', 'Draft')}</span>}
              </div>
              <h1 className="t1 mt-4">{v(course.title)}</h1>
              <p className="text-muted text-lg leading-8 mt-2">{v(course.summary)}</p>
              <div className="flex gap-x-6 gap-y-2 flex-wrap text-sm mt-4 text-body">
                <span className="row">
                  <Star className="text-award fill-current" size={19} />
                  {num(course.rating)}
                </span>
                <span className="row">
                  <UsersRound size={18} />
                  {num(course.count)} {t('طالب', 'students')}
                </span>
                <span className="row">
                  <Clock size={18} />
                  {num(Math.ceil(list.reduce((s, l) => s + l.seconds, 0) / 60))} {t('دقائق', 'min')}
                </span>
              </div>
            </div>
            {play ? (
              <VideoPlayer course={course} lesson={first} autoplay />
            ) : (
              <button
                onClick={() => setPlay(true)}
                className="relative aspect-video rounded-[20px] overflow-hidden group bg-slate-900"
              >
                <Image
                  src={courseImage(course)}
                  priority
                  className="object-cover opacity-70 transition duration-500 group-hover:scale-105"
                  fill
                  sizes="(max-width:1024px) 95vw,800px"
                  alt={v(course.title)}
                />
                <span className="absolute inset-0 flex flex-col gap-4 items-center justify-center text-white font-bold">
                  <span className="grid place-items-center rounded-full bg-white text-primary w-16 h-16 md:h-20 md:w-20 ring-8 ring-white/20">
                    <Play className="ml-1" fill="currentColor" size={30} />
                  </span>
                  {t('شاهد المعاينة المجانية', 'Watch free preview')}
                </span>
              </button>
            )}
          </div>
          <aside className="min-w-0 lg:row-start-1 lg:row-span-2 lg:col-start-2">
            <Buy course={course} />
          </aside>
          <div className="min-w-0 stack gap-5 lg:gap-6">
            <section className="card padded stack">
              <h2 className="t3">{t('ماذا ستتعلم؟', 'What you will learn')}</h2>
              <div className="two-cols text-[15px]">
                {list.slice(0, 6).map((l) => (
                  <Tick key={l.id}>{v(l.title)}</Tick>
                ))}
              </div>
            </section>
            <section className="card padded">
              <div className="between mb-3">
                <h2 className="t3">{t('محتوى الكورس', 'Course curriculum')}</h2>
                <Link href={`/learn/${id}?lesson=${first.id}`} className="link text-sm">
                  <CirclePlay size={19} />
                  {t('الدرس الأول', 'First lesson')}
                </Link>
              </div>
              {course.gated && (
                <p className="badge yellow mb-2">
                  {t(
                    'يلزم اجتياز اختبار كل درس لفتح الدرس التالي.',
                    'Pass each quiz to unlock the next lesson.',
                  )}
                </p>
              )}
              <Curriculum course={course} />
            </section>
            <Reviews course={id} />
          </div>
        </div>
        {!!similar.length && (
          <section className="mt-14">
            <h2 className="t2 mb-6">{t('كورسات مشابهة', 'Similar courses')}</h2>
            <div className="grid-cards">
              {similar.map((c) => (
                <CourseCard course={c} key={c.id} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
