/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow next/image to load avatars from Vercel Blob (used in Phase 5)
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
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
