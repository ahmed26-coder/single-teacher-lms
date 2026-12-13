'use client';
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as Drop from '@radix-ui/react-dropdown-menu';
import {
  Bell,
  BookOpen,
  ChevronDown,
  CircleHelp,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Search,
  Sun,
  UserRound,
  UserRoundPlus,
} from 'lucide-react';
import { useApp } from './platform';
import { Brand } from './shared';
import { Modal } from './ui/dialog';
import { Button } from './ui/button';
import { DemoDock, PORTAL_OPTIONS, useRoleSwitch } from './demo-switcher';
import { grades, studentName, type Role } from '@/lib/model';
import { cn } from '@/lib/utils';

export const homeFor = (r: Role) => (r === 'visitor' ? '/login' : r === 'assistant' ? '/teacher' : `/${r}`);
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const compact =
    /^\/(student|teacher|learn|quiz|login|register|forgot|checkout|success|certificate|invoice|parent)(\/|$)/.test(
      path,
    );
  return (
    <>
      <a
        className="sr-only focus:not-sr-only fixed top-1 start-1 z-[100] p-2 bg-background"
        href="#main-content"
      >
        Skip to content
      </a>
      <Header />
      <div id="main-content">{children}</div>
      {!compact && <Footer />}
      <DemoDock />
    </>
  );
}
function Header() {
  const { data, me, t, v, lang, toggleLang, dark, toggleTheme, grade, act } = useApp();
  const path = usePathname();
  const router = useRouter();
  const [modal, setModal] = useState('');
  const { openPortal, busyId } = useRoleSwitch();
  const links = [
    ['/', t('الرئيسية', 'Home')],
    ['/courses', t('الكورسات', 'Courses')],
    ['/about', t('عن المدرس', 'About')],
    ['/blog', t('المدوّنة', 'Blog')],
    ['/contact', t('تواصل معنا', 'Contact')],
  ];
  const guest = data.role === 'visitor';
  const dash = homeFor(data.role);
  const alerts = data.posts.filter((p) => p.kind === 'message' || p.kind === 'announcement');
  const school = data.role === 'teacher' || data.role === 'assistant';
  const label = school
    ? data.role === 'teacher'
      ? v(data.site.name)
      : t('المساعد', 'Assistant')
    : data.role === 'parent'
      ? t('ولي الأمر', 'Parent')
      : me
        ? studentName(me, lang)
        : '';
  const direction = lang === 'ar' ? 'rtl' : 'ltr';
  const logout = async () => {
    if (await act('logout')) {
      setModal('');
      router.replace('/');
    }
  };
  const prefs = (
    <>
      <Button variant="ghost" size="icon" aria-label={t('بحث', 'Search')} onClick={() => setModal('search')}>
        <Search />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={dark ? t('الوضع الفاتح', 'Light mode') : t('الوضع الداكن', 'Dark mode')}
        onClick={toggleTheme}
      >
        {dark ? <Sun /> : <Moon />}
      </Button>
      {(data.site.english || lang === 'en') && (
        <button type="button" aria-label={t('English', 'العربية')} className="lang-switch" onClick={toggleLang}>
          <Globe size={19} />
          {t('EN', 'عربي')}
        </button>
      )}
    </>
  );
  const courseMenu = (
    <Drop.Root dir={direction}>
      <Drop.Trigger className={cn('nav-link', path.startsWith('/courses') && 'current')}>
        {links[1][1]}
        <ChevronDown className="turn" size={16} />
      </Drop.Trigger>
      <Drop.Portal>
        <Drop.Content sideOffset={10} align="start" className="menu">
          <Drop.Item asChild>
            <Link className="menu-item font-bold text-primary" href="/courses">
              <BookOpen size={18} />
              {t('كل الكورسات', 'All courses')}
            </Link>
          </Drop.Item>
          {grades.map((g) => (
            <Drop.Item key={g} asChild>
              <Link href={`/courses?grade=${g}`} className="menu-item">
                <GraduationCap size={18} />
                {grade(g)}
              </Link>
            </Drop.Item>
          ))}
        </Drop.Content>
      </Drop.Portal>
    </Drop.Root>
  );
  const account = guest ? (
    <>
      <Link href="/login" className="login-link">
        {t('تسجيل الدخول', 'Sign in')}
      </Link>
      <Button asChild className="register-link">
        <Link href="/register">
          <UserRoundPlus />
          {t('إنشاء حساب', 'Sign up')}
        </Link>
      </Button>
    </>
  ) : (
    <>
      {data.role === 'student' && (
        <Drop.Root dir={direction}>
          <Drop.Trigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={t('الإشعارات', 'Notifications')}
            >
              <Bell />
              {alerts.some((p) => !me?.read.includes(p.id)) && (
                <i className="absolute bg-award w-2 h-2 rounded-full top-2 end-2" />
              )}
            </Button>
          </Drop.Trigger>
          <Drop.Portal>
            <Drop.Content className="menu w-[min(330px,92vw)]" align="end" sideOffset={8} collisionPadding={12}>
              <div className="between px-3 pt-2">
                <b>{t('الإشعارات', 'Notifications')}</b>
                <button className="link text-xs" onClick={() => void act('mark')}>
                  {t('قراءة الكل', 'Mark read')}
                </button>
              </div>
              {!alerts.length && <div className="sub p-3">{t('لا توجد إشعارات', 'No notifications')}</div>}
              {alerts.slice(0, 4).map((a) => (
                <Drop.Item key={a.id} asChild>
                  <Link className="menu-item border-b" href="/student/notifications">
                    <p className="text-sm line-clamp-2">{v(a.content)}</p>
                  </Link>
                </Drop.Item>
              ))}
            </Drop.Content>
          </Drop.Portal>
        </Drop.Root>
      )}
      <Drop.Root dir={direction}>
        <Drop.Trigger className="account-menu" aria-label={t('الحساب', 'Account')}>
          <span className="ico rounded-full w-10 h-10">
            <UserRound size={20} />
          </span>
          <span className="truncate max-w-28">{label}</span>
          <ChevronDown size={15} />
        </Drop.Trigger>
        <Drop.Portal>
          <Drop.Content className="menu" align="end" sideOffset={10}>
            <Drop.Item asChild>
              <Link className="menu-item" href={dash}>
                <LayoutDashboard size={18} />
                {t('لوحة التحكم', 'Dashboard')}
              </Link>
            </Drop.Item>
            {data.role === 'student' && (
              <>
                <Drop.Item asChild>
                  <Link className="menu-item" href="/student/courses">
                    <BookOpen size={18} />
                    {t('كورساتي', 'My courses')}
                  </Link>
                </Drop.Item>
                <Drop.Item asChild>
                  <Link className="menu-item" href="/student/profile">
                    <UserRound size={18} />
                    {t('الملف الشخصي', 'Profile')}
                  </Link>
                </Drop.Item>
              </>
            )}
            <div className="border-t my-1.5 pt-1.5">
              <div className="px-3 py-1 text-[11px] font-bold text-muted">
                {t('تبديل سريع للوحة', 'Quick switch')}
              </div>
              {PORTAL_OPTIONS.filter((o) => o.role !== data.role).map((o) => (
                <Drop.Item
                  key={o.id}
                  disabled={!!busyId}
                  className="menu-item text-sm"
                  onSelect={() => void openPortal(o.id, o.role, o.href)}
                >
                  <o.icon size={16} />
                  {v(o.title)}
                </Drop.Item>
              ))}
            </div>
            <Drop.Item className="menu-item text-danger border-t mt-1 pt-2" onSelect={logout}>
              <LogOut size={18} />
              {t('تسجيل الخروج', 'Sign out')}
            </Drop.Item>
          </Drop.Content>
        </Drop.Portal>
      </Drop.Root>
    </>
  );
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Brand />
        <nav className="main-links" aria-label={t('القائمة الرئيسية', 'Main menu')}>
          {links.map(([url, l], i) =>
            i === 1 ? (
              <span className="contents" key={url}>
                {courseMenu}
              </span>
            ) : (
              <Link key={url} className={cn('nav-link', path === url && 'current')} href={url}>
                {l}
              </Link>
            ),
          )}
        </nav>
        <div className="nav-actions">
          <div className="nav-prefs">{prefs}</div>
          {account}
          <Button
            variant="ghost"
            size="icon"
            className="hamburger"
            onClick={() => setModal('menu')}
            aria-label={t('القائمة', 'Menu')}
          >
            <Menu />
          </Button>
        </div>
      </div>
      <Modal
        open={modal === 'search'}
        onClose={() => setModal('')}
        title={t('ابحث في الكورسات', 'Search courses')}
      >
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get('q');
            setModal('');
            router.push(`/courses?q=${encodeURIComponent(String(q || ''))}`);
          }}
        >
          <input
            name="q"
            type="search"
            className="control"
            aria-label={t('اسم الكورس', 'Course title')}
            placeholder={t('مثال: قوانين نيوتن', 'Try: Newton’s laws')}
          />
          <Button type="submit">
            <Search />
            {t('بحث', 'Search')}
          </Button>
        </form>
      </Modal>
      <Modal open={modal === 'menu'} onClose={() => setModal('')} title={t('القائمة', 'Menu')} sheet>
        <div className="row pb-3 border-b">{prefs}</div>
        <nav className="my-3">
          {[
            ...links,
            ['/#faq', t('الأسئلة الشائعة', 'FAQ')],
            ...(!guest ? [[dash, t('لوحة التحكم', 'Dashboard')]] : []),
          ].map(([url, l]) => (
            <Link className="menu-item" key={url} href={url} onClick={() => setModal('')}>
              {l}
            </Link>
          ))}
        </nav>
        <div className="border-t pt-3 mb-3">
          <p className="text-xs font-bold text-muted mb-2 px-1">
            {t('دخول سريع للوحات التحكم', 'Quick dashboard access')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {PORTAL_OPTIONS.map((o) => (
              <Button
                key={o.id}
                type="button"
                size="sm"
                variant={data.role === o.role ? 'default' : 'soft'}
                disabled={!!busyId}
                onClick={() => void openPortal(o.id, o.role, o.href, () => setModal(''))}
              >
                <o.icon size={15} />
                <span className="truncate">{v(o.title).replace('لوحة ', '')}</span>
              </Button>
            ))}
          </div>
        </div>
        {guest ? (
          <div className="two-cols">
            <Button asChild onClick={() => setModal('')}>
              <Link href="/register">{t('إنشاء حساب', 'Sign up')}</Link>
            </Button>
            <Button variant="outline" asChild onClick={() => setModal('')}>
              <Link href="/login">{t('تسجيل الدخول', 'Sign in')}</Link>
            </Button>
          </div>
        ) : (
          <Button variant="outline" className="w-full" onClick={logout}>
            <LogOut />
            {t('تسجيل الخروج', 'Sign out')}
          </Button>
        )}
      </Modal>
    </header>
  );
}
function Footer() {
  const {
    data: { site, role },
    t,
    v,
    grade,
  } = useApp();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand />
            <p className="sub mt-4 max-w-80">{v(site.description)}</p>
          </div>
          <div>
            <h3>{t('روابط سريعة', 'Quick links')}</h3>
            <Link href="/about">{t('عن المدرس', 'About')}</Link>
            <Link href="/blog">{t('المدوّنة والإعلانات', 'Blog & announcements')}</Link>
            <Link href="/#pricing">{t('الأسعار والباقات', 'Pricing')}</Link>
            <Link href="/#reviews">{t('آراء الطلاب', 'Reviews')}</Link>
            <Link href={homeFor(role)}>
              {role === 'visitor' ? t('تسجيل الدخول', 'Sign in') : t('لوحة التحكم', 'Dashboard')}
            </Link>
          </div>
          <div>
            <h3>{t('الصفوف الدراسية', 'Years')}</h3>
            {grades.map((g) => (
              <Link key={g} href={`/courses?grade=${g}`}>
                {grade(g)}
              </Link>
            ))}
          </div>
          <div>
            <h3>{t('تواصل معنا', 'Contact')}</h3>
            <a href={`mailto:${site.email}`}>
              <Mail size={17} />
              <span dir="ltr">{site.email}</span>
            </a>
            <a href={`https://wa.me/${site.phone}`} target="_blank" rel="noreferrer">
              <MessageCircle size={17} />
              {t('واتساب', 'WhatsApp')}
            </a>
            <a href={`tel:+${site.phone}`}>
              <Phone size={17} />
              <span dir="ltr">+{site.phone}</span>
            </a>
          </div>
        </div>
        <div className="between border-t mt-9 pt-5 text-sm text-muted flex-wrap">
          <span>
            © {new Date().getFullYear()} {v(site.name)} · {t('جميع الحقوق محفوظة', 'All rights reserved')}
          </span>
          <Link className="row" href="/#faq">
            <CircleHelp size={17} />
            {t('الأسئلة الشائعة', 'FAQ')}
          </Link>
        </div>
      </div>
    </footer>
  );
}
