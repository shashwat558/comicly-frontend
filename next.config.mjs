import { fileURLToPath } from "node:url"
import path from "node:path"

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the workspace root: a stray ~/pnpm-lock.yaml otherwise makes
  // Turbopack treat the whole home directory as the project root.
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
