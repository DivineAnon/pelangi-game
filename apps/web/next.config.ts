import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export', // static files: the same build is served on the web and wrapped by Capacitor
  transpilePackages: ['@pelangi/content', '@pelangi/game-core'],
  devIndicators: false,
  agentRules: false,
};

export default config;
