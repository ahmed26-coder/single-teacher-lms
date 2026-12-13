import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { awards, spaces } from '@/db/schema';
import { isUUID } from '@/lib/read';
import { CertificateView } from '@/components/certificate';
export const metadata = {
  title: 'التحقق من الشهادة | Verify certificate',
  robots: { index: false, follow: false },
};
export default async function Verify({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUUID(id)) notFound();
  const [result] = await db
    .select({ data: spaces.data })
    .from(awards)
    .innerJoin(spaces, eq(awards.space, spaces.id))
    .where(eq(awards.id, id));
  const value = result?.data.certificates.find((a) => a.id === id);
  if (!value) notFound();
  return <CertificateView cert={{ ...value, student: '' }} teacher={result.data.site.name} />;
}
