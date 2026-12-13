import { TeacherPortal } from '@/components/teacher';

export const metadata = {
  title: 'الامتحانات الكاملة | Full exams',
  robots: { index: false, follow: false },
};

export default function ExamsPage() {
  return <TeacherPortal tab="exams" />;
}
