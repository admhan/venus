import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Envoi des logos (1 Mo maximum, contrôlé côté serveur).
    serverActions: { bodySizeLimit: "2mb" },
  },
};

export default nextConfig;
