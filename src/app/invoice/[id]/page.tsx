import { Invoice } from '@/components/checkout';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Invoice id={(await params).id} />;
}
