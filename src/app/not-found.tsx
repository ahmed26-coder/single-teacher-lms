'use client';
import Link from 'next/link';
import { useApp } from '@/components/platform';
import { Button } from '@/components/ui/button';
export default function NotFound() {
  const { t } = useApp();
  return (
    <main className="page grid place-items-center text-center">
      <div className="stack items-center">
        <b className="text-7xl text-primary">404</b>
        <h1 className="t2">{t('الصفحة غير موجودة', 'Page not found')}</h1>
        <Button asChild>
          <Link href="/">{t('العودة للرئيسية', 'Go home')}</Link>
        </Button>
      </div>
    </main>
  );
}
