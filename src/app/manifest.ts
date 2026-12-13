import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'أ. أحمد ياسين | فيزياء الثانوية العامة',
    short_name: 'أحمد ياسين',
    description: 'دروس ومراجعات واختبارات الفيزياء للمرحلة الثانوية',
    lang: 'ar',
    dir: 'rtl',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f7f8fd',
    theme_color: '#6342ea',
    icons: [
      { src: '/app-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/app-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/app-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'الكورسات', url: '/courses' },
      { name: 'كورساتي', url: '/student/courses' },
    ],
  };
}
