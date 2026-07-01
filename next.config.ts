import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite abrir el dev server desde la IP local sin bloquear HMR.
  allowedDevOrigins: ["192.168.8.114"],
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/uploads/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "api.retelaspa.cl",
        pathname: "/uploads/**",
        search: "",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-src 'self' https://www.instagram.com;",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
