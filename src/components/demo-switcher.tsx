'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  ChevronUp,
  Eye,
  GraduationCap,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Presentation,
  Sparkles,
  UserCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Button } from './ui/button';
import type { Role } from '@/lib/model';
import { cn } from '@/lib/utils';

type PortalOption = {
  id: string;
  role: Exclude<Role, 'visitor'>;
  href: string;
  icon: LucideIcon;
  tone: 'violet' | 'blue' | 'teal' | 'amber' | 'rose';
  title: { ar: string; en: string };
  subtitle: { ar: string; en: string };
  badge: { ar: string; en: string };
  cta: { ar: string; en: string };
};

export const PORTAL_OPTIONS: PortalOption[] = [
  {
    id: 'student',
    role: 'student',
    href: '/student',
    icon: GraduationCap,
    tone: 'violet',
    title: { ar: 'لوحة الطالب', en: 'Student Dashboard' },
    subtitle: {
      ar: 'الكورسات، المشغّل، الاختبارات، الواجبات، المحفظة، الشهادات وخطة المذاكرة.',
      en: 'Courses, player, quizzes, homework, wallet, certificates & planner.',
    },
    badge: { ar: '١٥ قسمًا', en: '15 sections' },
    cta: { ar: 'دخول لوحة الطالب', en: 'Open Student' },
  },
  {
    id: 'teacher',
    role: 'teacher',
    href: '/teacher',
    icon: Presentation,
    tone: 'blue',
    title: { ar: 'لوحة المعلم (الأدمن)', en: 'Teacher (Admin)' },
    subtitle: {
      ar: 'إدارة الكورسات، الطلاب، التقارير، المدفوعات، الأكواد، الدعم والإعدادات.',
      en: 'Courses, students CRM, reports, payments, codes, support & settings.',
    },
    badge: { ar: '١٨ قسمًا', en: '18 sections' },
    cta: { ar: 'دخول لوحة المعلم', en: 'Open Admin' },
  },
  {
    id: 'assistant',
    role: 'assistant',
    href: '/teacher',
    icon: UserCheck,
    tone: 'teal',
    title: { ar: 'لوحة المساعد', en: 'Assistant Panel' },
    subtitle: {
      ar: 'تصحيح الواجبات، الرد على الأسئلة، وتذاكر الدعم بدون رؤية الأرباح.',
      en: 'Grade homework, moderate Q&A and handle support — no finance access.',
    },
    badge: { ar: 'صلاحيات محددة', en: 'Scoped' },
    cta: { ar: 'دخول كمساعد', en: 'Open Assistant' },
  },
  {
    id: 'parent',
    role: 'parent',
    href: '/parent',
    icon: Users,
    tone: 'amber',
    title: { ar: 'لوحة ولي الأمر', en: 'Parent Portal' },
    subtitle: {
      ar: 'متابعة سجل حضور الطالب ونسب تقدّمه في الكورسات ودرجات الاختبارات.',
      en: 'Follow attendance heatmap, course progress and quiz/homework grades.',
    },
    badge: { ar: 'متابعة فقط', en: 'Read-only' },
    cta: { ar: 'دخول كولي أمر', en: 'Open Parent' },
  },
];

export function useRoleSwitch() {
  const { act, data, t } = useApp();
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  const openPortal = async (id: string, role: Exclude<Role, 'visitor'>, href: string, onDone?: () => void) => {
    if (busyId) return;
    // Already signed in with the requested role: navigate straight there
    if (data.role === role) {
      onDone?.();
      router.push(href);
      return;
    }
    setBusyId(id);
    const res = await act('demo', { role, takeover: true });
    setBusyId(null);
    if (res?.data) {
      const label =
        role === 'teacher'
          ? t('تم الدخول إلى لوحة المعلم', 'Switched to Teacher dashboard')
          : role === 'student'
            ? t('تم الدخول إلى لوحة الطالب', 'Switched to Student dashboard')
            : role === 'assistant'
              ? t('تم الدخول كمساعد', 'Switched to Assistant panel')
              : t('تم الدخول كولي أمر', 'Switched to Parent portal');
      toast.success(label);
      onDone?.();
      router.push(href);
    }
  };

  const exitToVisitor = async (onDone?: () => void) => {
    if (busyId) return;
    setBusyId('visitor');
    const res = await act('logout');
    setBusyId(null);
    if (res) {
      toast.success(t('تمت العودة لوضع الزائر', 'Switched to visitor view'));
      onDone?.();
      router.push('/');
    }
  };

  return { busyId, openPortal, exitToVisitor, currentRole: data.role };
}

/**
 * Floating quick-access switcher available across the whole app so the owner/reviewer
 * can jump between Student, Teacher (Admin), Hero Studio, Assistant and Parent in 1 click.
 */
export function DemoDock() {
  const { t, v, reviewMode } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { busyId, openPortal, exitToVisitor, currentRole } = useRoleSwitch();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Hide on printable certificate / invoice pages for a clean screenshot
  if (/^\/(certificate|invoice)(\/|$)/.test(path)) return null;

  const activeLabel =
    currentRole === 'teacher'
      ? t('المعلم', 'Admin')
      : currentRole === 'student'
        ? t('الطالب', 'Student')
        : currentRole === 'assistant'
          ? t('المساعد', 'Assistant')
          : currentRole === 'parent'
            ? t('ولي الأمر', 'Parent')
            : null;

  return (
    <div ref={wrapRef} className="demo-dock no-print">
      {open && (
        <div
          className="demo-dock-panel"
          role="dialog"
          aria-label={t('الدخول السريع للوحات التحكم', 'Quick dashboard switcher')}
        >
          <div className="between pb-3 mb-2 border-b">
            <div className="row gap-2">
              <span className="ico w-9 h-9 rounded-xl">
                <LayoutDashboard size={18} />
              </span>
              <div>
                <b className="text-sm block leading-tight">{t('معاينة لوحات التحكم', 'Preview dashboards')}</b>
                <small className="text-[11px] text-muted">
                  {reviewMode
                    ? t('وضع المراجعة: بدون تحقق — ادخل واخرج بحرية', 'Review mode: no login required')
                    : t('دخول تجريبي فوري بضغطة واحدة', 'Instant 1-click demo access')}
                </small>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-icon !w-9 !min-h-9"
              aria-label={t('إغلاق', 'Close')}
              onClick={() => setOpen(false)}
            >
              <X size={17} />
            </button>
          </div>

          <div className="stack gap-1.5">
            {PORTAL_OPTIONS.map((opt) => {
              const isActive = currentRole === opt.role && (opt.id !== 'teacher' || path !== '/teacher/hero');
              const loading = busyId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!!busyId}
                  onClick={() => void openPortal(opt.id, opt.role, opt.href, () => setOpen(false))}
                  className={cn('demo-dock-item', `tone-${opt.tone}`, isActive && 'is-active')}
                >
                  <span className="demo-dock-ico">
                    {loading ? <LoaderCircle size={18} className="animate-spin" /> : <opt.icon size={18} />}
                  </span>
                  <span className="min-w-0 flex-1 text-start">
                    <b className="text-sm block leading-snug truncate">{v(opt.title)}</b>
                    <small className="text-[11px] text-muted block truncate">{v(opt.badge)}</small>
                  </span>
                  {isActive ? (
                    <span className="badge green text-[11px] py-0.5 px-2 shrink-0">
                      <Check size={12} />
                      {t('نشط', 'Active')}
                    </span>
                  ) : (
                    <ArrowLeft size={15} className="mirror text-muted shrink-0" />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              disabled={!!busyId}
              onClick={() => void openPortal('hero', 'teacher', '/teacher/hero', () => setOpen(false))}
              className={cn(
                'demo-dock-item tone-rose',
                currentRole === 'teacher' && path === '/teacher/hero' && 'is-active',
              )}
            >
              <span className="demo-dock-ico">
                {busyId === 'hero' ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Sparkles size={18} />
                )}
              </span>
              <span className="min-w-0 flex-1 text-start">
                <b className="text-sm block leading-snug truncate">
                  {t('استوديو الـ Hero والتخصصات', 'Hero & Specialty Studio')}
                </b>
                <small className="text-[11px] text-muted block truncate">
                  {t('١٨ تخصصًا · معاينة حية', '18 specialties · live preview')}
                </small>
              </span>
              <ArrowLeft size={15} className="mirror text-muted shrink-0" />
            </button>
          </div>

          {reviewMode && (
            <p className="mt-2.5 pt-2.5 border-t text-[11px] leading-5 text-muted">
              {t(
                '🔓 الأمان معطّل مؤقتًا للمراجعة (لا تسجيل، لا صفحة 403، ولا قيود اشتراك). لإعادته: اضبط NEXT_PUBLIC_REVIEW_MODE=off.',
                '🔓 Security is temporarily off for review (no login, no 403, no enrollment locks). Re-enable with NEXT_PUBLIC_REVIEW_MODE=off.',
              )}
            </p>
          )}
          {currentRole !== 'visitor' && !reviewMode && (
            <button
              type="button"
              disabled={!!busyId}
              onClick={() => void exitToVisitor(() => setOpen(false))}
              className="mt-2.5 pt-2.5 border-t w-full row justify-center gap-1.5 text-xs font-bold text-danger hover:underline min-h-9"
            >
              {busyId === 'visitor' ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                <LogOut size={14} />
              )}
              {t('العودة كزائر (تسجيل الخروج)', 'Return as visitor (sign out)')}
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        className={cn('demo-dock-trigger', open && 'is-open')}
        aria-expanded={open}
        onClick={() => setOpen((s) => !s)}
      >
        <span className="demo-dock-dot" aria-hidden="true" />
        <LayoutDashboard size={19} />
        <span className="demo-dock-label">{t('لوحات التحكم', 'Dashboards')}</span>
        {reviewMode && !activeLabel && <span className="demo-dock-pill">{t('مراجعة', 'Review')}</span>}
        {activeLabel && <span className="demo-dock-pill">{activeLabel}</span>}
        <ChevronUp size={16} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
    </div>
  );
}

/**
 * Homepage quick-preview strip with 4 prominent 1-click cards to explore every dashboard.
 */
export function DashboardShowcase() {
  const { t, v } = useApp();
  const { busyId, openPortal, currentRole } = useRoleSwitch();

  return (
    <section className="wrap demo-showcase-wrap" id="dashboards">
      <div className="demo-showcase-head">
        <span className="badge">
          <Eye size={15} />
          {t('معاينة تجريبية سريعة', 'Quick demo preview')}
        </span>
        <h2 className="t2 mt-2.5">
          {t('استكشف', 'Explore the')} <span className="text-primary">{t('لوحات التحكم', 'dashboards')}</span>
        </h2>
        <p className="sub mt-1.5 max-w-xl mx-auto">
          {t(
            'ادخل مباشرة بضغطة واحدة لتجربة لوحة الطالب أو المعلم (الأدمن) أو المساعد أو ولي الأمر من غير كتابة بيانات.',
            'Jump straight into the Student, Teacher (Admin), Assistant or Parent dashboard in one click — no credentials needed.',
          )}
        </p>
      </div>

      <div className="demo-showcase-grid">
        {PORTAL_OPTIONS.map((opt) => {
          const isActive = currentRole === opt.role;
          const loading = busyId === opt.id;
          return (
            <article key={opt.id} className={cn('demo-card', `demo-tone-${opt.tone}`)}>
              <div className="between gap-2">
                <span className="demo-card-ico">
                  <opt.icon size={23} />
                </span>
                <span className="demo-card-tag">{isActive ? t('متصل الآن', 'Active') : v(opt.badge)}</span>
              </div>
              <div className="stack gap-1.5">
                <h3 className="t4">{v(opt.title)}</h3>
                <p className="sub text-[13px] leading-6">{v(opt.subtitle)}</p>
              </div>
              <Button
                type="button"
                size="sm"
                className="demo-card-btn mt-auto w-full"
                disabled={!!busyId}
                onClick={() => void openPortal(opt.id, opt.role, opt.href)}
              >
                {loading ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <>
                    {isActive ? t('فتح اللوحة', 'Open panel') : v(opt.cta)}
                    <ArrowLeft size={16} className="mirror" />
                  </>
                )}
              </Button>
            </article>
          );
        })}
      </div>

      <div className="demo-showcase-foot">
        <button
          type="button"
          disabled={!!busyId}
          onClick={() => void openPortal('hero', 'teacher', '/teacher/hero')}
          className="demo-hero-shortcut"
        >
          {busyId === 'hero' ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}
          <span>
            {t(
              'جرّب أيضًا: استوديو تخصيص الـ Hero والتخصصات (١٨ تخصصًا)',
              'Also try: Hero & Specialty Studio (18 subjects)',
            )}
          </span>
          <ArrowLeft size={16} className="mirror" />
        </button>
      </div>
    </section>
  );
}
