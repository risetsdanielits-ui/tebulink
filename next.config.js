/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Opsi swcMinify diaktifkan secara default
  output: 'standalone',
  // Opsi experimental.appDir dihapus karena sudah tidak diperlukan di Next.js 13+
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': require('path').resolve(__dirname, 'src'),
    };
    return config;
  },
};

module.exports = nextConfig;
