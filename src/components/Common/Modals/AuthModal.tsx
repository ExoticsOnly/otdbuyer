// components/AuthModal.tsx
"use client";

import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

export default function AuthModal() {
    const router = useRouter();

    const handleSignIn = () => {
        router.push("/auth/signin");
    };

    const handleSignUp = () => {
        router.push("/auth/signup");
    };

    return (
        <Dialog open={true} onOpenChange={() => { }}>
            <DialogContent
                className="sm:max-w-md min-h-[320px] [&>button]:hidden gap-6 p-8 border-gray-700 dark:border-gray-800"
                onInteractOutside={(e) => e.preventDefault()}
                onEscapeKeyDown={(e) => e.preventDefault()}
            >
                <DialogHeader className="space-y-4 text-center">
                    <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                        <Lock className="w-8 h-8 text-primary" />
                    </div>
                    <DialogTitle className="text-2xl font-semibold text-center">
                        Sign In Required
                    </DialogTitle>
                    <DialogDescription className="text-base text-center text-muted-foreground">
                        You need to be signed in to access this page. Please sign in to continue and unlock all features.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 mt-2">
                    <Button
                        onClick={handleSignIn}
                        className="w-full h-11 text-base font-medium"
                        size="lg"
                    >
                        Sign In
                    </Button>
                    <Button
                        onClick={handleSignUp}
                        variant="outline"
                        className="w-full h-11 text-white font-medium bg-[#008CFF] dark:bg-[#008CFF]"
                        size="lg"
                    >
                        Sign Up
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
