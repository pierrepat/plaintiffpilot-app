import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Agency logos are served from Supabase Storage's public bucket. We render
    // them with `unoptimized`, but next/image still validates the host.
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co' }],
  },
};

export default nextConfig;
