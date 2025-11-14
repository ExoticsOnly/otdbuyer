import Home from "@/components/Home";
import { Metadata } from "next";

export const metadata: Metadata = {
	title: `Buy & Sell Cars | Transparent Pricing through AI`,
	description: `Buy & Sell Cars | Transparent Pricing through AI`,
	openGraph: {
		type: "website",
		title: `Full-Stack SaaS Boilerplate for Next.js - SaaSBold Demo`,
		description: `A full-stack SaaS boilerplate and starter kit comes with all essential integrations, pages, components, user/admin dashboards, landing page, design source and everything you need to turn your feature-rich SaaS startup idea into reality in a day!`,
		images:
			"/image.png",
	},
	twitter: {
		card: "summary_large_image",
		title: `Buy & Sell Cars | Transparent Pricing through AI`,
		description: `Buy & Sell Cars | Transparent Pricing through AI`,
		images:
			"/image.png",
	},
};

export default function HomePage() {
	return (
		<main>
			<Home />
		</main>
	);
}
