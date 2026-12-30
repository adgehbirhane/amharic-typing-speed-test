import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/test', destination: '/', permanent: true },
      { source: '/leaderboard', destination: '/progress', permanent: true },
    ];
  },
};

export default nextConfig;
