import type { NextConfig } from "next";

// Use Webpack for compatibility with local environments that restrict
// Turbopack's compiler sockets. App Router behavior is unchanged.
const nextConfig: NextConfig = { devIndicators: false, allowedDevOrigins: ["127.0.0.1"] };

export default nextConfig;
