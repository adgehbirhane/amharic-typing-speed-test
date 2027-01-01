import type { NextConfig } from 'next';

/** Names this build, so the offline copy of the site knows when a newer version is out. */
const APP_VERSION = (
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.COMMIT_REF ||
  process.env.BUILD_ID ||
  Date.now().toString(36)
).slice(0, 12);

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_APP_VERSION: APP_VERSION },
  async redirects() {
    return [
      { source: '/test', destination: '/', permanent: true },
      // Live races moved under Games; old links, room links included, still work.
      { source: '/race', destination: '/games/live-race', permanent: true },
    ];
  },
  async headers() {
    // The worker must always be checked for a new version.
    return [{ source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }] }];
  },
};

export default nextConfig;
