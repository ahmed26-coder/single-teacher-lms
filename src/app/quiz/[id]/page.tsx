import { Quiz } from '@/components/quiz';
export const metadata = { title: 'اختبار الدرس | Quiz' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Quiz id={(await params).id} />;
}
