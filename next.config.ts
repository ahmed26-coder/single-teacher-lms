import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  devIndicators: false,
  outputFileTracingIncludes: {
    '/api/media': ['./media/**/*.pdf', './media/*.mp4'],
    '/api/platform': ['./media/demo-*.png'],
  },
  experimental: { proxyClientMaxBodySize: '33mb', inlineCss: true },
};
export default nextConfig;
