import dotenv from 'dotenv';
import type { NextConfig } from 'next';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const nextConfig: NextConfig = {
  reactCompiler: true,
  reactStrictMode: true,
};

export default nextConfig;
