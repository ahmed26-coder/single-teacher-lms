'use client';
import { text, type Order } from '@/lib/model';
import { cn } from '@/lib/utils';
import { useApp } from './platform';
export const statuses = {
  paid: text('مدفوع', 'Paid'),
  pending: text('قيد المراجعة', 'Under review'),
  refunded: text('مسترد', 'Refunded'),
  declined: text('مرفوض', 'Declined'),
};
export function OrderState({ status }: { status: Order['status'] }) {
  const { v } = useApp();
  return (
    <span
      className={cn(
        'badge',
        status === 'paid' ? 'green' : status === 'pending' ? 'yellow' : status === 'declined' ? 'red' : 'blue',
      )}
    >
      {v(statuses[status])}
    </span>
  );
}
export const orderNo = (o: Order) => o.id.slice(0, 8).toUpperCase();
