/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  // Set NEXT_PUBLIC_BASE_PATH=/your-repo-name when deploying to github.io/repo-name
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig
