/** @type {import('next').NextConfig} */

// set origin header
const originalFetch = global.fetch;

global.fetch = async (url, options = {}) => {
	options.headers = {
		...options.headers,
		Origin: process.env.NEXT_PUBLIC_CLIENT_URL || "http://localhost:3000",
	};
	return originalFetch(url, options);
};

const nextConfig = {
	env: {
		NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
	},
	images: {
		domains: ["localhost", "outthedoor.ai", "imagesdl.dealercenter.net"],
		remotePatterns: [
			{ protocol: "https", hostname: "**.amazonaws.com" },
			{ protocol: "https", hostname: "**" },
			{ protocol: "https", hostname: "cdn.sanity.io" },
			{ protocol: "https", hostname: "images.unsplash.com" },
			{ protocol: "https", hostname: "lh3.googleusercontent.com" },
			{ protocol: "https", hostname: "avatars.githubusercontent.com" },
			{ protocol: "https", hostname: "pub-b7fd9c30cdbf439183b75041f5f71b92.r2.dev" },
			{ protocol: "https", hostname: "imagesdl.dealercenter.net" },
		],
	},

	webpack(config) {
		// Find the existing rule that handles SVG imports
		const fileLoaderRule = config.module.rules.find((rule) =>
			rule.test?.test?.(".svg")
		);

		// 1) Keep importing SVGs as URLs when you add `?url`
		config.module.rules.push({
			...fileLoaderRule,
			test: /\.svg$/i,
			resourceQuery: /url/, // *.svg?url
		});

		// 2) Default: import SVG as a React component
		config.module.rules.push({
			test: /\.svg$/i,
			issuer: /\.[jt]sx?$/,
			resourceQuery: { not: /url/ },
			use: ["@svgr/webpack"],
		});

		// Prevent the default loader from also handling SVGs
		if (fileLoaderRule) fileLoaderRule.exclude = /\.svg$/i;

		return config;
	},
};

module.exports = nextConfig;
