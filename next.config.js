/** @type {import('next').NextConfig} */

// set origin header
const originalFetch = global.fetch;

global.fetch = async (url, options = {}) => {
  options.headers = {
    ...options.headers,
    Origin: process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3000',
  };
  return originalFetch(url, options);
};

const nextConfig = {
	images: {
		domains: ["localhost", "outthedoor.ai"],
		remotePatterns: [
			{
				protocol: "https",
				hostname: "cdn.sanity.io",
				port: "",
			},
			{
				protocol: 'https',
				hostname: 'images.unsplash.com',
			},
			{
				protocol: "https",
				hostname: "lh3.googleusercontent.com",
				port: "",
			},
			{
				protocol: "https",
				hostname: "avatars.githubusercontent.com",
				port: "",
			},
			{
				protocol: "https",
				hostname: "pub-b7fd9c30cdbf439183b75041f5f71b92.r2.dev",
				port: "",
			},
		],
	},
};

module.exports = nextConfig;
