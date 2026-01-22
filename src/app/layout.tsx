import { Inter } from "next/font/google";
import { Providers } from "./providers";
import { Metadata } from "next";
import { ZipCodeProvider } from "./context/ZipCodeContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    metadataBase: new URL('https://outthedoor.ai'),
    title: `Buy & Sell Cars | Transparent Pricing through AI`,
    description: `Buy & Sell Cars | Transparent Pricing through AI`,
    icons: {
        icon: '/assets/logo/otd-v2.png',  // Add this
        apple: '/assets/logo/otd-v2.png', // Optional: for Apple devices
    },
    openGraph: {
        type: "website",
        title: `Buy & Sell Cars | Transparent Pricing through AI`,
        description: `Buy & Sell Cars | Transparent Pricing through AI`,
        images: ["/assets/logo/otd-v2.png"],
    },
    twitter: {
        card: "summary_large_image",
        title: `Buy & Sell Cars | Transparent Pricing through AI`,
        description: `Buy & Sell Cars | Transparent Pricing through AI`,
        images: ["/assets/logo/otd-v2.png"],
    },
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang='en' suppressHydrationWarning={true}>
            <body className={`${inter.className} flex min-h-screen flex-col dark:bg-[#151F34]`}>
                <ZipCodeProvider>

                    <Providers>{children}</Providers>

                </ZipCodeProvider>
            </body>
        </html>
    );
}
