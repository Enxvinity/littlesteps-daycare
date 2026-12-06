/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: next.config.ts
 *
 * Description:
 * This file configures how Next.js builds and serves the LittleSteps application.
 * Its inputs are the project source files and the options declared below, which
 * Next.js reads every time `npm run dev` or `npm run build` starts. Processing
 * enables the Turbopack loader for Tailwind CSS, turns off Next.js's generated
 * helper files so the repository only contains team-authored code, and adds
 * basic security headers to every response. The output is the runtime
 * configuration object that Next.js uses while compiling pages, API routes, and
 * the request proxy for all environments (local development and Vercel).
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ---- Keep the repository limited to team-authored files ----
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },

  // ---- Tailwind CSS through Turbopack ----
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // ---- Security headers on every response ----
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
