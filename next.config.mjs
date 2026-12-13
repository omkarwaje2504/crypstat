/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Profile pictures and blog cover images are sent through server actions (max 1 MB file + base64 overhead).
    serverActions: { bodySizeLimit: "2mb" },
  },
};

export default nextConfig;
