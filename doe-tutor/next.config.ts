import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "ALLOWALL" },
          {
            key: "Content-Security-Policy",
            // Tighten frame-ancestors to your LMS domain before production
            value: "frame-ancestors 'self' https://review.articulate.com *",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
