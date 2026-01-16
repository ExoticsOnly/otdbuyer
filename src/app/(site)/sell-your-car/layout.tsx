// layout.tsx
import LayoutAuthModal from "@/components/Common/Modals/LayoutAuthModal";
import Header from "@/components/Header";
import { getServerSession } from "next-auth";

export default async function SellYourCarLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession();
    const isAuthenticated = !!session?.user;

    return (
        <div className="min-h-screen bg-[#F9F9F9] dark:bg-background">
            <Header />
            {!isAuthenticated && <LayoutAuthModal />}
            <div className={!isAuthenticated ? "pointer-events-none blur-sm" : ""}>
                {children}
            </div>
        </div>
    );
}
