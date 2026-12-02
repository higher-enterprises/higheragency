import type { NextConfig } from 'next';
const config: NextConfig = { experimental: { serverActions: { bodySizeLimit: '64mb' } } };
export default config;
