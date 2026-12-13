import { Classroom } from '@/components/classroom';
import { snapshot } from '@/lib/read';
import { pickCourse } from '@/lib/model';
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: pickCourse(await snapshot(), id)?.title.ar || 'الدرس' };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Classroom id={(await params).id} />;
}
