import { Success } from '@/components/checkout';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Success id={(await params).id} />;
}
