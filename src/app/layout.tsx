import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { Platform } from '@/components/platform';
import { Shell } from '@/components/shell';
import { snapshot } from '@/lib/read';
import { resolveSubtitle, themeStyleVars } from '@/lib/specialties';
import './globals.css';
import './shell.css';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#6342ea' };
export async function generateMetadata(): Promise<Metadata> {
  const { site } = await snapshot();
  const lang = (await cookies()).get('language')?.value === 'en' && site.english ? 'en' : 'ar';
  const sub = resolveSubtitle(site)[lang];
  return {
    title: {
      default: `${site.name[lang]} | ${sub}`,
      template: `%s | ${site.name[lang]}`,
    },
    description: site.description[lang],
    icons: { icon: '/mark.svg', apple: '/app-192.png' },
    applicationName: site.name[lang],
  };
}
export default async function RootLayout({ children }: { children: ReactNode }) {
  const [data, jar] = await Promise.all([snapshot(), cookies()]);
  const lang = jar.get('language')?.value === 'en' && data.site.english ? 'en' : 'ar';
  const dark = jar.get('theme')?.value === 'dark';
  const vars = themeStyleVars(data.site, dark) as React.CSSProperties;
  return (
    <html
      lang={lang}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={dark ? 'dark' : ''}
      style={vars}
      data-scroll-behavior="smooth"
    >
      <body>
        <Platform initial={data} language={lang} theme={dark}>
          <Shell>{children}</Shell>
        </Platform>
      </body>
    </html>
  );
}
