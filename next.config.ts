import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // dev-превью открывается не с localhost (Arena/E2B, облачные IDE)
  allowedDevOrigins: ['*.e2b.app', '*.arena.ai'],
};

export default nextConfig;
