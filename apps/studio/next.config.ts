import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@finpilot/studio", "@finpilot/framework"]
};

export default nextConfig;
