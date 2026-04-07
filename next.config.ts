import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow pdf-parse (uses Node.js built-ins) only in server routes
  serverExternalPackages: ["pdf-parse"],
};

export default nextConfig;
