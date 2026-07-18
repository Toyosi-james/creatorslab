import path from "path";
import { fileURLToPath } from "url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // Pin workspace root so Next.js loads .env.local from this folder (not C:\Users\user)
  turbopack: {
    root: projectRoot,
  },
  async redirects() {
    return [
      { source: "/dashboard", destination: "/create", permanent: true },
      { source: "/planner", destination: "/library", permanent: true },
      { source: "/planner/:path*", destination: "/library", permanent: true },
      { source: "/ideas", destination: "/create", permanent: true },
      { source: "/calendar", destination: "/library", permanent: true },
      { source: "/analytics", destination: "/create", permanent: true },
      { source: "/media", destination: "/library", permanent: true },
      { source: "/brand", destination: "/profile", permanent: true },
    ];
  },
};

export default nextConfig;
