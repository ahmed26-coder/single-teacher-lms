import { TeacherPortal } from '@/components/teacher';
export const metadata = { title: 'لوحة المدرس | Teacher dashboard', robots: { index: false, follow: false } };
export default function Page() {
  return <TeacherPortal tab="home" />;
}
