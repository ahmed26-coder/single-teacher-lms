'use client';
import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarClock,
  ClipboardList,
  FileCheck2,
  FolderOpen,
  Headphones,
  Heart,
  LayoutDashboard,
  MessageCircleQuestion,
  NotebookPen,
  ScrollText,
  Trophy,
  UserRound,
  Wallet,
} from 'lucide-react';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { ReviewGate } from '../shared';
import { Dashboard, type NavItem } from '../dashboard';

import { StudentHome } from './home';
import { MyCourses, NotesHub, PdfLibrary, SchedulePlanner } from './study';
import { Assignments, MyQuestions, Quizzes } from './assess';
import { Achievements, Certificates, Notifications, Profile, Support, WalletPayments } from './account';

export function StudentPortal({ tab }: { tab: string }) {
  const { data, t, me } = useApp();
  if (data.role !== 'student' || !me) return <ReviewGate role="student" />;

  // Backwards-compatible aliases for old links
  const normalized = tab === 'live' ? 'schedule' : tab === 'payments' ? 'wallet' : tab;

  const unread = data.posts.filter(
    (p) => ['message', 'announcement'].includes(p.kind) && !me.read.includes(p.id),
  ).length;
  const openTickets = data.tickets.filter((tk) => tk.status === 'open').length;
  const pendingHw = data.assignments.filter(
    (a) => !data.submissions.some((s) => s.assignment === a.id && s.student === me.id),
  ).length;

  const gLearn = t('التعلّم', 'Learning');
  const gAssess = t('التقييم والمراجعة', 'Assessment');
  const gProgress = t('التقدّم والمجتمع', 'Progress');
  const gAccount = t('الحساب والمالية', 'Account');

  const nav: NavItem[] = [
    { id: 'home', label: t('الرئيسية', 'Overview'), icon: LayoutDashboard, group: gLearn },
    { id: 'courses', label: t('كورساتي', 'My courses'), icon: BookOpen, group: gLearn },
    { id: 'schedule', label: t('الجدول والخطة', 'Schedule & plan'), icon: CalendarClock, group: gLearn },
    { id: 'library', label: t('مكتبة المذكرات', 'PDF library'), icon: FolderOpen, group: gLearn },
    { id: 'notes', label: t('ملاحظاتي', 'My notes'), icon: NotebookPen, group: gLearn },
    { id: 'favorites', label: t('المفضلة', 'Favorites'), icon: Heart, group: gLearn },
    {
      id: 'quizzes',
      label: t('الاختبارات والنتائج', 'Quizzes'),
      short: t('الاختبارات', 'Quizzes'),
      icon: ClipboardList,
      group: gAssess,
    },
    { id: 'assignments', label: t('الواجبات', 'Homework'), icon: FileCheck2, badge: pendingHw, group: gAssess },
    { id: 'questions', label: t('أسئلتي', 'My Q&A'), icon: MessageCircleQuestion, group: gAssess },
    { id: 'achievements', label: t('الإنجازات والترتيب', 'Achievements'), icon: Trophy, group: gProgress },
    { id: 'certificates', label: t('الشهادات', 'Certificates'), icon: ScrollText, group: gProgress },
    {
      id: 'wallet',
      label: t('المحفظة والمدفوعات', 'Wallet & billing'),
      short: t('المحفظة', 'Wallet'),
      icon: Wallet,
      group: gAccount,
    },
    { id: 'notifications', label: t('الإشعارات', 'Notifications'), icon: Bell, badge: unread, group: gAccount },
    {
      id: 'support',
      label: t('الدعم الفني', 'Support'),
      icon: Headphones,
      badge: openTickets,
      group: gAccount,
    },
    { id: 'profile', label: t('الملف الشخصي', 'Profile'), icon: UserRound, group: gAccount },
  ];

  const active = nav.some((n) => n.id === normalized) ? normalized : 'home';
  const courses = data.courses.filter((c) => me.courses.includes(c.id));

  return (
    <Dashboard
      nav={nav}
      bottomIds={['home', 'courses', 'quizzes', 'wallet']}
      base="student"
      active={active}
      extra={
        ['courses', 'favorites', 'library'].includes(active) && (
          <Button asChild size="sm">
            <Link href="/courses">
              {t('تصفح الكورسات', 'Explore courses')}
              <ArrowLeft className="mirror" />
            </Link>
          </Button>
        )
      }
    >
      {active === 'home' && <StudentHome courses={courses} me={me} />}
      {active === 'courses' && <MyCourses list={courses} me={me} />}
      {active === 'favorites' && (
        <MyCourses list={data.courses.filter((c) => me.favorites.includes(c.id))} me={me} favorite />
      )}
      {active === 'schedule' && <SchedulePlanner me={me} />}
      {active === 'library' && <PdfLibrary courses={courses} me={me} />}
      {active === 'notes' && <NotesHub me={me} />}
      {active === 'assignments' && <Assignments courses={courses} />}
      {active === 'quizzes' && <Quizzes courses={courses} me={me} />}
      {active === 'questions' && <MyQuestions courses={courses} me={me} />}
      {active === 'certificates' && <Certificates courses={courses} me={me} />}
      {active === 'achievements' && <Achievements me={me} />}
      {active === 'wallet' && <WalletPayments me={me} />}
      {active === 'notifications' && <Notifications me={me} />}
      {active === 'support' && <Support />}
      {active === 'profile' && <Profile me={me} />}
    </Dashboard>
  );
}

export { ParentPortal } from '../parent';
