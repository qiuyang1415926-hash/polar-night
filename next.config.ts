import type { NextConfig } from "next";

// Use Webpack for compatibility with local environments that restrict
// Turbopack's compiler sockets. App Router behavior is unchanged.
// staleTimes.dynamic: a page visited in the last 30 s opens from the client cache, so hopping
// between modules and back is instant. Published content is cached on the server anyway.
const nextConfig: NextConfig = { devIndicators: false, allowedDevOrigins: ["127.0.0.1"], experimental: { staleTimes: { dynamic: 30 } } };

export default nextConfig;
