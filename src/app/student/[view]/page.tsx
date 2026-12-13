import { StudentPortal } from '@/components/student';
export const metadata = { title: 'لوحة الطالب | Student dashboard', robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ view: string }> }) {
  return <StudentPortal tab={(await params).view} />;
}
