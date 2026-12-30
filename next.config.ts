import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: '/test', destination: '/', permanent: true }];
  },
};

export default nextConfig;
