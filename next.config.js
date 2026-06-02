/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for pdf-parse and other Node.js libraries in API routes
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse", "langchain"],
  },
};

module.exports = nextConfig;
