/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  env: {
    NEXT_API_URL: process.env.NEXT_API_URL || 'https://astrobaby-pj0t.onrender.com/api/v1',
  },
  images: {
    domains: ['images.unsplash.com', 'res.cloudinary.com', 'cdn.pixabay.com'],
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
