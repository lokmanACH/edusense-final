import type { NextConfig } from "next";

// Use a relaxed type because `allowedDevOrigins` is not a known NextConfig property
const nextConfig: NextConfig & Record<string, any> = {
  /* config options here */
  allowedDevOrigins: ['192.168.1.21'],
};

export default nextConfig;
