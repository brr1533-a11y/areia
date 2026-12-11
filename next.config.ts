import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // PGlite loads its own WebAssembly files at runtime, so it must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Account pages read the session cookie and the database on every request, so they render per request.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
