"use client";

import { useRouter } from "next/navigation";
import AuthModal from "./AuthModal";

export default function LayoutAuthModal() {
  const router = useRouter();

  const handleCut = () => {
    console.log("🔴 CUT BUTTON CLICKED"); // DEBUG: check if this appears in console
    
    // Try both methods to ensure redirect works
    router.replace("/");
    
    // Fallback: hard navigation (always works)
    setTimeout(() => {
      window.location.href = "/";
    }, 100);
  };

  return (
    <AuthModal
      isOpen={true}
      showCutButton={true}
      dismissable={false}
      onCut={handleCut}
    />
  );
}
