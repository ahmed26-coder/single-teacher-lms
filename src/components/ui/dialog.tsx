'use client';
import * as D from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useApp } from '@/components/platform';
import { Button } from './button';

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  sheet = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  sheet?: boolean;
}) {
  const { t } = useApp();
  return (
    <D.Root
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <D.Portal>
        <D.Overlay className="overlay" />
        <D.Content aria-describedby={undefined} className={cn('modal', sheet && 'sheet', className)}>
          <div className="between mb-4">
            <D.Title className="t3">{title}</D.Title>
            <D.Close asChild>
              <Button variant="ghost" size="icon" aria-label={t('إغلاق', 'Close')}>
                <X />
              </Button>
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
