/** @type {import('next').NextConfig} */

// set origin header
const originalFetch = global.fetch;

global.fetch = async (url, options = {}) => {
	options.headers = {
		...options.headers,
		Origin: process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3000',
	};
	return originalFetch(url, options);
}

const nextConfig = {
	images: {
		domains: [
			"localhost",
			"outthedoor.ai",
			"imagesdl.dealercenter.net" 
		],
		remotePatterns: [
			{
				protocol: "https",
				hostname: "**.amazonaws.com", 
			},
			{
				protocol: "https",
				hostname: "**", 
			},
			{
				protocol: "https",
				hostname: "cdn.sanity.io",
			},
			{
				protocol: "https",
				hostname: "images.unsplash.com",
			},
			{
				protocol: "https",
				hostname: "lh3.googleusercontent.com",
			},
			{
				protocol: "https",
				hostname: "avatars.githubusercontent.com",
			},
			{
				protocol: "https",
				hostname: "pub-b7fd9c30cdbf439183b75041f5f71b92.r2.dev",
			},
			{
				protocol: "https",
				hostname: "imagesdl.dealercenter.net",
			},
		],
	},
};

module.exports = nextConfig;
