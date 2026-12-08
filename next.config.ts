import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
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
