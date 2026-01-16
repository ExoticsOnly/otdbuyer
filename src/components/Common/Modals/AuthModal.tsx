// components/AuthModal.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lock, X } from "lucide-react";

interface AuthModalProps {
    isOpen?: boolean;
    onClose?: () => void;
    showCutButton?: boolean;
    dismissable?: boolean;
}

export default function AuthModal({ 
    isOpen = true, 
    onClose, 
    showCutButton = false,
    dismissable = true 
}: AuthModalProps) {
    const router = useRouter();
    const [internalOpen, setInternalOpen] = useState(isOpen);

    // Sync internal state with prop changes
    useEffect(() => {
        setInternalOpen(isOpen);
    }, [isOpen]);

    const handleSignIn = () => {
        router.push("/auth/signin");
    };

    const handleSignUp = () => {
        router.push("/auth/signup");
    };

    const handleClose = () => {
        if (!dismissable) return;
        
        setInternalOpen(false);
        if (onClose) {
            onClose();
        }
    };

    const handleOpenChange = (open: boolean) => {
        if (!dismissable && !open) return;
        setInternalOpen(open);
    };

    return (
        <Dialog open={internalOpen} onOpenChange={handleOpenChange}>
            <DialogContent
                className="sm:max-w-md min-h-[320px] gap-6 p-8 border-gray-700 dark:border-gray-800"
                onInteractOutside={(e) => !dismissable && e.preventDefault()}
                onEscapeKeyDown={(e) => !dismissable && e.preventDefault()}
            >
                {/* Close button - only show when showCutButton is true */}
                {showCutButton && (
                    <button
                        onClick={handleClose}
                        tabIndex={-1}
                        className="absolute right-4 top-4 w-8 h-8 rounded-full bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        aria-label="Close"
                    >
                        <X className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                        <span className="sr-only">Close</span>
                    </button>
                )}

                <DialogHeader className="space-y-4 text-center">
                    <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                        <Lock className="w-8 h-8 text-primary" />
                    </div>
                    <DialogTitle className="text-2xl font-semibold text-center">
                        Sign In Required
                    </DialogTitle>
                    <DialogDescription className="text-base text-center text-muted-foreground">
                        You need to be signed in to access this. Please sign in to continue and unlock all features.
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
