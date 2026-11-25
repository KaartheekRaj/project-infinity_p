import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is opened over this workstation's LAN address during development.
  allowedDevOrigins: ["10.175.156.196"],
  outputFileTracingExcludes: {
    "/*": ["./Insta_feed/**/*", "./.npm-cache/**/*"],
  },
};

export default nextConfig;
