'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardList,
  CreditCard,
  FileCheck2,
  FileText,
  Headphones,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  PanelsTopLeft,
  Plus,
  Settings2,
  Sparkles,
  Ticket,
  UserCog,
  UsersRound,
  Video,
} from 'lucide-react';
import { useApp } from '../platform';
import { Dashboard, type NavItem } from '../dashboard';
import { Empty, Forbidden, ReviewGate } from '../shared';
import { Button } from '../ui/button';
import { Overview } from './overview';
import { CourseManager } from './courses';

const CourseBuilder = dynamic(() => import('./builder').then((m) => m.CourseBuilder));
const Reports = dynamic(() => import('./reports').then((m) => m.Reports));
const Students = dynamic(() => import('./students').then((m) => m.Students));
const Questions = dynamic(() => import('./questions').then((m) => m.Questions));
const Exams = dynamic(() => import('./exams').then((m) => m.Exams));
const Grading = dynamic(() => import('./teaching').then((m) => m.Grading));
const Discussions = dynamic(() => import('./teaching').then((m) => m.Discussions));
const LiveClasses = dynamic(() => import('./teaching').then((m) => m.LiveClasses));
const SupportDesk = dynamic(() => import('./support').then((m) => m.SupportDesk));
const CertificatesManager = dynamic(() => import('./support').then((m) => m.CertificatesManager));
const Finance = dynamic(() => import('./finance').then((m) => m.Finance));
const Offers = dynamic(() => import('./finance').then((m) => m.Offers));
const HeroStudio = dynamic(() => import('./hero-studio').then((m) => m.HeroStudio));
const Settings = dynamic(() => import('./settings').then((m) => m.Settings));
const SiteContent = dynamic(() => import('./settings').then((m) => m.SiteContent));
const Access = dynamic(() => import('./access').then((m) => m.Access));

export function TeacherPortal({ tab }: { tab: string }) {
  const { t, data } = useApp();
  const owner = data.role === 'teacher';
  if (!owner && data.role !== 'assistant') return <ReviewGate role="teacher" />;

  const gMain = t('الرئيسية', 'Overview');
  const gTeach = t('المحتوى والتدريس', 'Teaching');
  const gPeople = t('الطلاب والمتابعة', 'Students & care');
  const gMoney = t('المالية والعروض', 'Finance');
  const gSite = t('المنصة والإعدادات', 'Platform');

  const nav: NavItem[] = [
    { id: 'home', label: t('نظرة عامة', 'Overview'), icon: LayoutDashboard, group: gMain },
    { id: 'reports', label: t('التقارير والتحليلات', 'Reports'), icon: BarChart3, group: gMain },
    { id: 'courses', label: t('الكورسات', 'Courses'), icon: BookOpen, group: gTeach },
    { id: 'questions', label: t('الاختبارات والأسئلة', 'Quizzes & bank'), icon: ListChecks, group: gTeach },
    {
      id: 'exams', label: t('الامتحانات الكاملة', 'Full exams'), icon: FileText,
      badge: data.attempts.filter((a) => a.status === 'pending').length, group: gTeach,
    },
    {
      id: 'assignments', label: t('الواجبات والتصحيح', 'Assignments'), icon: FileCheck2,
      badge: data.submissions.filter((s) => s.mark === undefined).length, group: gTeach,
    },
    { id: 'live', label: t('الحصص المباشرة', 'Live sessions'), icon: Video, group: gTeach },
    { id: 'students', label: t('الطلاب', 'Students'), icon: UsersRound, group: gPeople },
    { id: 'certificates', label: t('الشهادات الصادرة', 'Certificates'), icon: Award, group: gPeople },
    {
      id: 'discussions', label: t('الأسئلة والتقييمات', 'Discussions'), icon: MessageCircle,
      badge: data.posts.filter((p) => p.kind === 'question' && !p.reply && !p.hidden).length, group: gPeople,
    },
    {
      id: 'support', label: t('تذاكر الدعم', 'Support desk'), icon: Headphones,
      badge: data.tickets.filter((tk) => tk.status === 'open').length, group: gPeople,
    },
  ];
  // Assistants share all teaching/management pages. Only the staff directory and platform secrets stay owner-only.
  if (owner)
    nav.push(
      {
        id: 'payments', label: t('المدفوعات والإيصالات', 'Payments'), short: t('المدفوعات', 'Payments'),
        icon: CreditCard, badge: data.orders.filter((o) => o.status === 'pending').length, group: gMoney,
      },
      { id: 'offers', label: t('الأكواد والباقات', 'Codes & bundles'), icon: Ticket, group: gMoney },
      { id: 'hero', label: t('الواجهة والـ Hero', 'Hero & Specialty'), icon: Sparkles, group: gSite },
      { id: 'content', label: t('محتوى الموقع', 'Site content'), icon: PanelsTopLeft, group: gSite },
      { id: 'access', label: t('المساعدون والرواتب', 'Assistants & payroll'), icon: UserCog, group: gSite },
      { id: 'settings', label: t('الإعدادات', 'Settings'), icon: Settings2, group: gSite },
    );

  if (!nav.length)
    return (
      <main className="page">
        <div className="wrap">
          <Empty title={t('لم يعيّن المدرس مهام لك بعد', 'No permissions assigned yet')} />
        </div>
      </main>
    );

  const active = tab;
  if (!nav.some((n) => n.id === active) && active !== 'builder')
    return <Forbidden role="teacher" />;

  return (
    <Dashboard
      base="teacher"
      nav={nav}
      bottomIds={owner ? ['home', 'courses', 'students', 'payments'] : ['home', 'courses', 'students', 'support']}
      active={active === 'builder' ? 'courses' : active}
      extra={
        ['courses', 'home'].includes(active) ? (
          <>
            {owner && active === 'home' && (
              <Button size="sm" variant="soft" asChild>
                <Link href="/teacher/hero">
                  <Sparkles size={16} />
                  {t('تخصيص الـ Hero', 'Customize Hero')}
                </Link>
              </Button>
            )}
            <Button size="sm" asChild>
              <Link href="/teacher/builder">
                <Plus size={16} />
                {t('إضافة كورس', 'New course')}
              </Link>
            </Button>
          </>
        ) : active === 'builder' ? (
          <Button variant="outline" size="sm" asChild>
            <Link href="/teacher/courses">
              <ClipboardList size={16} />
              {t('قائمة الكورسات', 'All courses')}
            </Link>
          </Button>
        ) : undefined
      }
    >
      {active === 'home' && <Overview />}
      {active === 'reports' && <Reports />}
      {active === 'courses' && <CourseManager />}
      {active === 'builder' && <CourseBuilder />}
      {active === 'students' && <Students />}
      {active === 'certificates' && <CertificatesManager />}
      {active === 'questions' && <Questions />}
      {active === 'exams' && <Exams />}
      {active === 'assignments' && <Grading />}
      {active === 'discussions' && <Discussions />}
      {active === 'support' && <SupportDesk />}
      {active === 'live' && <LiveClasses />}
      {active === 'payments' && <Finance />}
      {active === 'offers' && <Offers />}
      {active === 'access' && <Access />}
      {active === 'hero' && <HeroStudio />}
      {active === 'content' && <SiteContent />}
      {active === 'settings' && <Settings />}
    </Dashboard>
  );
}
