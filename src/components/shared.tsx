'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  Clock3,
  GraduationCap,
  Heart,
  Inbox,
  LoaderCircle,
  LockKeyhole,
  Presentation,
  Star,
  UserCheck,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { courseImage, lessons, nextLesson, progress, type Course } from '@/lib/model';
import { getSpecialty, resolveSubtitle } from '@/lib/specialties';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { useState, type ReactNode } from 'react';

export function Brand() {
  const { v, data } = useApp();
  const spec = getSpecialty(data.site.specialty);
  const logoSrc = data.site.logo || (spec.id === 'physics' ? '/mark.svg' : spec.icon);
  return (
    <Link href="/" className="brand" aria-label={v(data.site.name)}>
      <Image unoptimized loading="eager" src={logoSrc} width={54} height={54} alt="" />
      <span>
        <b>{v(data.site.name)}</b>
        <small>{v(resolveSubtitle(data.site))}</small>
      </span>
    </Link>
  );
}
export function Stars({ count = 5, size = 17 }: { count?: number; size?: number }) {
  return (
    <span className="inline-flex gap-[3px] text-award" role="img" dir="ltr" aria-label={`${count}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} fill={n <= count ? 'currentColor' : 'none'} strokeWidth={2} />
      ))}
    </span>
  );
}
export function Avatar({ id = 0, size = 44 }: { id?: number; size?: number }) {
  return (
    <Image
      src={`/images/face${id % 9}.webp`}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={{ height: size, width: size }}
      unoptimized
    />
  );
}
export function Progress({ value, label }: { value: number; label?: string }) {
  return (
    <div
      className="meter"
      role="progressbar"
      aria-label={label || 'Progress'}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
export function Empty({
  icon: Icon = Inbox,
  title,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="card flex flex-col gap-3 items-center text-center p-8 py-14 col-span-full">
      <span className="ico">
        <Icon />
      </span>
      <h3 className="t4">{title}</h3>
      {children}
    </div>
  );
}
export function Crumbs({ items }: { items: [string, string?][] }) {
  const { t } = useApp();
  return (
    <nav className="row text-sm text-muted flex-wrap mb-6" aria-label={t('مسار التصفح', 'Breadcrumbs')}>
      <Link className="hover:text-primary" href="/">
        {t('الرئيسية', 'Home')}
      </Link>
      {items.map(([title, url], i) => (
        <span className="row" key={i}>
          <ChevronLeft className="mirror" size={15} />
          {url ? (
            <Link href={url} className="hover:text-primary">
              {title}
            </Link>
          ) : (
            <span className="text-body">{title}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function Favorite({ course, className }: { course: Course; className?: string }) {
  const { me, act, t, data } = useApp();
  const router = useRouter();
  const saved = me?.favorites.includes(course.id);
  return (
    <Button
      aria-pressed={!!saved}
      aria-label={saved ? t('حذف من المفضلة', 'Remove from favorites') : t('أضف للمفضلة', 'Add to favorites')}
      className={cn('bg-background', saved && 'text-danger', className)}
      variant="outline"
      size="icon"
      onClick={async () => {
        if (data.role !== 'student') {
          router.push('/login?next=/courses/' + course.id);
          return;
        }
        if (await act('favorite', { id: course.id }))
          toast.success(
            saved
              ? t('حُذف من المفضلة', 'Removed from favorites')
              : t('أُضيف إلى المفضلة', 'Added to favorites'),
          );
      }}
    >
      <Heart fill={saved ? 'currentColor' : 'none'} />
    </Button>
  );
}
export function CourseCard({
  course: c,
  list = false,
  learning = false,
}: {
  course: Course;
  list?: boolean;
  learning?: boolean;
}) {
  const { me, t, v, grade, num, money } = useApp();
  const count = lessons(c).length;
  const href = learning ? `/learn/${c.id}?lesson=${nextLesson(c, me).id}` : `/courses/${c.id}`;
  return (
    <article className={cn('card course-card', list && 'course-row')}>
      <div className="course-cover">
        <Link className="absolute inset-0" href={href} aria-label={v(c.title)}>
          <Image
            fill
            src={courseImage(c)}
            alt={v(c.title)}
            sizes="(max-width:620px) 92vw,(max-width:960px) 48vw,390px"
          />
        </Link>
        <Favorite course={c} className="absolute start-3 top-3 border-0 shadow-sm" />
        {!c.price && <span className="badge green absolute top-4 end-4">{t('مجاني', 'Free')}</span>}
      </div>
      <div className="flex flex-col flex-1 gap-3 p-5">
        <div className="between">
          <span className="badge">{grade(c.grade)}</span>
          <span className="row text-sm font-bold">
            <Star size={17} className="text-award fill-current" />
            {num(c.rating)}
          </span>
        </div>
        <h3 className="t3">
          <Link className="hover:text-primary" href={href}>
            {v(c.title)}
          </Link>
        </h3>
        {list && <p className="sub">{v(c.summary)}</p>}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted text-sm mb-1">
          <span className="row">
            <BookOpen size={17} />
            {num(count)} {t('دروس', 'lessons')}
          </span>
          <span className="row">
            <Clock3 size={17} />
            {t('ترم', 'Term')} {num(c.term)}
          </span>
          <span className="row">
            <UsersRound size={17} />
            {num(c.count)}
          </span>
        </div>
        {learning ? (
          <div className="mt-auto">
            <div className="between mb-2 text-sm font-bold">
              <span>{t('تقدّمك', 'Progress')}</span>
              <span className="text-primary">{num(progress(c, me))}%</span>
            </div>
            <Progress value={progress(c, me)} />
            <Button asChild className="mt-5 w-full">
              <Link href={href}>
                {t('متابعة التعلّم', 'Continue learning')}
                <ArrowLeft className="mirror" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="between border-t pt-3 mt-auto">
            <span className="row flex-wrap">
              <b className="text-lg text-primary">{c.price ? money(c.price) : t('مجاني', 'Free')}</b>
              {c.before > c.price && <s className="text-xs text-muted">{money(c.before)}</s>}
            </span>
            <Button asChild size="sm" variant="soft">
              <Link href={href}>
                {t('التفاصيل', 'Details')}
                <ArrowLeft className="mirror" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
export function Forbidden({
  login = false,
  role,
}: {
  login?: boolean;
  role?: 'student' | 'teacher' | 'parent';
}) {
  const { t, act, hydrating } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  if (hydrating) {
    return (
      <main className="page grid place-items-center">
        <div className="stack items-center gap-3 text-muted">
          <LoaderCircle className="animate-spin text-primary" size={38} />
          <p className="text-sm font-bold">{t('جارٍ تحميل الجلسة…', 'Loading session…')}</p>
        </div>
      </main>
    );
  }

  const enterDemo = async (target: 'student' | 'teacher' | 'assistant' | 'parent', href?: string) => {
    if (busy) return;
    setBusy(target);
    const res = await act('demo', { role: target, takeover: true });
    setBusy(null);
    if (res?.data) {
      toast.success(t('تم الدخول التجريبي بنجاح', 'Signed in to demo'));
      if (href) router.replace(href);
    }
  };

  return (
    <main className="page grid place-items-center">
      <div className="card padded w-[min(92vw,520px)] text-center stack items-center gap-4">
        <div className="ico w-16 h-16">
          <LockKeyhole size={30} />
        </div>
        <p className="text-6xl text-primary font-extrabold leading-none">403</p>
        <div>
          <h1 className="t3">{t('هذه الصفحة تحتاج إلى صلاحية', 'Permission required')}</h1>
          <p className="sub mt-2">
            {login
              ? t(
                  'ادخل مباشرة بحساب تجريبي بضغطة واحدة أو سجّل الدخول لحسابك.',
                  'Enter directly with a 1-click demo account or sign in.',
                )
              : t('تحقّق من حسابك أو من اشتراكك في الكورس.', 'Check your account or course enrollment.')}
          </p>
        </div>

        {role === 'student' && (
          <Button size="lg" className="w-full" disabled={!!busy} onClick={() => void enterDemo('student')}>
            {busy === 'student' ? <LoaderCircle className="animate-spin" /> : <GraduationCap />}
            {t('دخول تجريبي كطالب', 'Enter Student Demo')}
          </Button>
        )}
        {role === 'teacher' && (
          <div className="grid sm:grid-cols-2 gap-2.5 w-full">
            <Button size="lg" disabled={!!busy} onClick={() => void enterDemo('teacher')}>
              {busy === 'teacher' ? <LoaderCircle className="animate-spin" /> : <Presentation />}
              {t('دخول كمعلم (أدمن)', 'Teacher Demo')}
            </Button>
            <Button size="lg" variant="soft" disabled={!!busy} onClick={() => void enterDemo('assistant', '/teacher')}>
              {busy === 'assistant' ? <LoaderCircle className="animate-spin" /> : <UserCheck />}
              {t('دخول كمساعد', 'Assistant Demo')}
            </Button>
          </div>
        )}
        {role === 'parent' && (
          <Button size="lg" className="w-full" disabled={!!busy} onClick={() => void enterDemo('parent')}>
            {busy === 'parent' ? <LoaderCircle className="animate-spin" /> : <Users />}
            {t('دخول تجريبي كولي أمر', 'Enter Parent Demo')}
          </Button>
        )}

        <div className="row justify-center flex-wrap gap-3 pt-1">
          <Button variant={role ? 'outline' : 'default'} onClick={() => router.push('/login')}>
            {t('تسجيل الدخول', 'Sign in')}
          </Button>
          <Button asChild variant="outline">
            <Link href="/">{t('العودة للرئيسية', 'Go home')}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
/** In Review Mode dashboards open by themselves — show a short loader instead of a 403 wall. */
export function ReviewGate({ role }: { role?: 'student' | 'teacher' | 'parent' }) {
  const { t, act, reviewMode } = useApp();
  const [failed, setFailed] = useState(false);
  const target = role || 'teacher';
  if (reviewMode) {
    return (
      <main className="page grid place-items-center">
        <div className="stack items-center text-center gap-3 text-muted">
          <LoaderCircle className="animate-spin text-primary" size={38} />
          <p className="text-sm font-bold">
            {t('جارٍ فتح لوحة التحكم في وضع المراجعة…', 'Opening dashboard in review mode…')}
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await act('demo', { role: target, takeover: true });
              setFailed(!res);
            }}
          >
            {failed
              ? t('اضغط لإعادة المحاولة', 'Tap to retry')
              : t('فتح اللوحة الآن', 'Open dashboard now')}
          </Button>
        </div>
      </main>
    );
  }
  return <Forbidden login role={role} />;
}
export function Tick({ children }: { children: ReactNode }) {
  return (
    <span className="row text-body">
      <span className="ico green w-6 h-6 rounded-full">
        <Check size={15} />
      </span>
      {children}
    </span>
  );
}
