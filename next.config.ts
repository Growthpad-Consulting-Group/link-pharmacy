import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stock and prices come live from Odoo on every request, so pages render dynamically
  // instead of being prerendered (Cache Components would require Suspense around each read).
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Odoo product photos are proxied through /api/product-image on this site, so no remote host is needed.
    remotePatterns: [],
  },
};

export default nextConfig;
