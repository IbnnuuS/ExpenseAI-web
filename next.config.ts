import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
  },
  // Menggunakan path absolut agar Turbopack tidak komplain
  // @ts-ignore
  turbopack: {
    root: path.resolve(process.cwd()),
  }
};

export default nextConfig;
