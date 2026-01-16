// components/Common/Modals/LayoutAuthModal.tsx
"use client";

import AuthModal from "./AuthModal";

export default function LayoutAuthModal() {
    return (
        <AuthModal 
            isOpen={true}
            showCutButton={false}
            dismissable={false}
        />
    );
}
