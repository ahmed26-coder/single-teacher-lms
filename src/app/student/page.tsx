import { StudentPortal } from '@/components/student';
export const metadata = { title: 'لوحة الطالب | Student dashboard', robots: { index: false, follow: false } };
export default function Page() {
  return <StudentPortal tab="home" />;
}
