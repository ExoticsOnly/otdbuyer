// app/(site)/dealer/listings/add/layout.tsx
import { Suspense } from "react";
import { Loader } from "lucide-react";

export default function DealerAddListingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Suspense
            fallback={
                <div className="flex items-center justify-center min-h-screen">
                    <Loader className="animate-spin" />
                </div>
            }
        >
            {children}
        </Suspense>
    );
}
