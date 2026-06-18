import type { NextConfig } from "next";
import os from "os";

function getLocalNetworkIPs() {
  const interfaces = os.networkInterfaces();
  const ips: string[] = ["localhost:3000", "localhost:3001", "127.0.0.1:3000", "127.0.0.1:3001"];
  for (const name of Object.keys(interfaces)) {
    const netInterface = interfaces[name];
    if (netInterface) {
      for (const net of netInterface) {
        if (net.family === "IPv4" && !net.internal) {
          ips.push(net.address);
          ips.push(`${net.address}:3000`);
          ips.push(`${net.address}:3001`);
        }
      }
    }
  }
  return ips;
}

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client"],
  experimental: {
    serverActions: {
      allowedOrigins: getLocalNetworkIPs(),
    },
  },
};

export default nextConfig;
