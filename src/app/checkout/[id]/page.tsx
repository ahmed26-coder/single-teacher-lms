import { Checkout } from '@/components/checkout';
export const metadata = { title: 'إتمام الاشتراك | Checkout' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Checkout id={(await params).id} />;
}
