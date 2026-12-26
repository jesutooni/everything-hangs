import type { NextConfig } from 'next';

const config: NextConfig = {
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 85] },
  // Without these two, `next dev` writes AGENTS.md again.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
