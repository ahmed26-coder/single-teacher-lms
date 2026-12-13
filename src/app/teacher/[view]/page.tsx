import { TeacherPortal } from '@/components/teacher';
export const metadata = { title: 'إدارة المنصة | Management', robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ view: string }> }) {
  return <TeacherPortal tab={(await params).view} />;
}
