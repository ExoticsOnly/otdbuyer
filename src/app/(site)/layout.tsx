"use client";
import "../../styles/satoshi.css";
import "react-quill/dist/quill.snow.css";
import "../../styles/globals.css";
import { Providers } from "./providers";
import ToastContext from "../context/ToastContext";
import NextTopLoader from "nextjs-toploader";
import Loader from "@/components/Common/PreLoader";
import FooterWrapper from "@/components/Footer/FooterWrapper";
import { usePathname } from "next/navigation";

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const pathname = usePathname();

	// ✅ More comprehensive check - log the pathname to debug
	console.log("Current pathname:", pathname);

	// ✅ Check if current route should hide footer
	const shouldHideFooter = pathname && (
		pathname.includes('/dashboard') ||
		pathname.includes('/admin') ||
		pathname.includes('/dealer') ||
		pathname.includes('/listings') ||
		pathname.includes('/leads') ||
		pathname.includes('/analytics') ||
		pathname.includes('/settings') ||
		pathname.startsWith('/user/') ||
		pathname.startsWith('/dealer/') ||
		pathname.startsWith('/admin/')
	);

	console.log("Should hide footer:", shouldHideFooter);

	return (
		<>
			<Loader />
			<>
				<ToastContext />
				<Providers>
					<NextTopLoader
						color='#635BFF'
						crawlSpeed={300}
						showSpinner={false}
						shadow='none'
					/>
					{children}
					{!shouldHideFooter && <FooterWrapper />}
				</Providers>
			</>
		</>
	);
}
