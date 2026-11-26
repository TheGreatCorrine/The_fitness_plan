import type { NextConfig } from "next";
const config: NextConfig = {
  async redirects() {
    return [{ source: "/demo", destination: "/", permanent: false }];
  },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  images: { unoptimized: true },
};
export default config;
