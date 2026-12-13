import { ExamRunner } from '@/components/exam';
export const metadata = { title: 'امتحان | Exam', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ExamRunner id={(await params).id} />;
}
