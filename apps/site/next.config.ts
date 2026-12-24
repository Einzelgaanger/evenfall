import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@app/core"],
  // The app itself is a static build in public/app. Every address under /app that isn't a file opens it.
  rewrites: async () => [{ source: "/app/:path*", destination: "/app/index.html" }],
  headers: async () => [
    { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "X-Frame-Options", value: "DENY" }] },
    { source: "/app/_expo/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }, // file names change with their contents
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
  ],
};
export default config;
