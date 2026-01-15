"use client";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { Price } from "@/types/priceItem";
import { useSession } from "next-auth/react";
import { useState } from "react";

interface PaymentMethodProps {
  plan?: Price;
  onComplete?: () => void;
}

const PaymentMethod = ({ plan, onComplete }: PaymentMethodProps) => {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const [isProcessing, setIsProcessing] = useState(false);

  console.log("The session: ", session);

  const handlePayNow = async () => {
    if (!plan?.priceId) {
      console.log("No pricing plan selected");
      return;
    }

    setIsProcessing(true);

    try {
      const response = await fetch('/api/stripe/dealer-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: plan.priceId,
          email: session?.user?.email, 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      if (data.url) {
        // Clear all persisted dealer signup data before redirecting to Stripe
        if (onComplete) {
          onComplete();
        }
        
        console.log('Redirecting to Stripe Checkout...');
        
        // Small delay to ensure localStorage is cleared
        setTimeout(() => {
          window.location.href = data.url;
        }, 100);
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setIsProcessing(false);
      // You might want to show an error notification here
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-12">
        <h1
          className={cn(
            "text-4xl font-bold mb-3",
            theme === "dark" ? "text-foreground" : "text-[#424242]"
          )}
        >
          Choose Payment Method
        </h1>
        <p
          className={cn(
            "text-base",
            theme === "dark"
              ? "text-muted-foreground"
              : "text-[#696D8C]"
          )}
        >
          Securely add your preferred payment method to complete the setup.
        </p>
      </div>

      {/* Content Container */}
      <div className="space-y-8 max-w-2xl mx-auto">
        {/* Stripe Payment Method */}
        <div className="space-y-6 flex justify-center">
          {/* Stripe Button with Checkmark */}
          <svg 
            className="cursor-pointer" 
            width="126" 
            height="67" 
            viewBox="0 0 96 47" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M8 0.500244H87.0371C91.1792 0.500244 94.5371 3.85811 94.5371 8.00024V38.4153C94.5371 42.5574 91.1792 45.9153 87.0371 45.9153H8C3.85787 45.9153 0.50001 42.5574 0.5 38.4153V8.00024C0.5 3.85811 3.85786 0.500244 8 0.500244Z" stroke="#008CFF" />
            <path d="M75.0371 23.5819C75.0371 19.7513 73.1413 16.7286 69.5181 16.7286C65.8794 16.7286 63.678 19.7514 63.678 23.552C63.678 28.0559 66.2771 30.3303 70.0072 30.3303C71.8266 30.3303 73.2025 29.9263 74.2421 29.3578V26.365C73.2026 26.8738 72.0101 27.1881 70.4965 27.1881C69.0136 27.1881 67.6988 26.6793 67.5307 24.9136H75.0066C75.0066 24.719 75.0371 23.941 75.0371 23.5819ZM67.4848 22.1604C67.4848 20.4695 68.5397 19.7662 69.5029 19.7662C70.4354 19.7662 71.4292 20.4695 71.4292 22.1604H67.4848ZM57.777 16.7286C56.2786 16.7286 55.3154 17.4169 54.7804 17.8959L54.5816 16.9681H51.2183V34.4153L55.0403 33.6223L55.0556 29.3876C55.606 29.7767 56.4162 30.3303 57.7616 30.3303C60.4982 30.3303 62.9901 28.1756 62.9901 23.4323C62.9748 19.0928 60.4523 16.7286 57.7768 16.7286M56.8595 27.0384C55.9575 27.0384 55.4223 26.7242 55.0555 26.3352L55.0401 20.7837C55.4377 20.3498 55.988 20.0506 56.8595 20.0506C58.2507 20.0506 59.2138 21.5768 59.2138 23.537C59.2138 25.5421 58.2659 27.0384 56.8595 27.0384ZM45.9591 15.8458L49.7965 15.0378V12.0002L45.9591 12.7933V15.8458ZM45.9591 16.983H49.7965V30.0759H45.9591V16.983ZM41.8467 18.0903L41.6021 16.983H38.2998V30.0759H42.1219V21.2027C43.0238 20.0506 44.5527 20.2601 45.0266 20.4246V16.983C44.5374 16.8034 42.7487 16.4742 41.8467 18.0903ZM34.2026 13.736L30.4723 14.5141L30.4571 26.4997C30.4571 28.7144 32.1541 30.3453 34.4167 30.3453C35.6703 30.3453 36.5876 30.1209 37.092 29.8515V26.814C36.6029 27.0085 34.1873 27.6968 34.1873 25.4822V20.1702H37.092V16.983H34.1873L34.2026 13.736ZM23.8679 20.7837C23.8679 20.2002 24.3571 19.9757 25.1675 19.9757C26.3293 19.9757 27.7969 20.3199 28.9588 20.9334V17.4169C27.6899 16.9232 26.4363 16.7286 25.1675 16.7286C22.0639 16.7286 20 18.3148 20 20.9634C20 25.0931 25.8094 24.4348 25.8094 26.2155C25.8094 26.9037 25.198 27.1282 24.3418 27.1282C23.0729 27.1282 21.4524 26.6194 20.1681 25.9311V29.4924C21.5899 30.091 23.027 30.3453 24.3418 30.3453C27.5217 30.3453 29.7079 28.8041 29.7079 26.1257C29.6927 21.6666 23.8679 22.4596 23.8679 20.7837Z" fill="#635BFF" />
            <path d="M0.794922 24.5642V5.21456C2.38945 1.00477 6.09003 -0.0157296 7.741 0.000244141H24.196L0.794922 24.5642Z" fill="#008CFF" />
            <path d="M4.39062 8.46313L6.89062 10.9631L11.8906 5.96313" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Pay Now Button */}
        <div className="space-y-4 pt-4">
          <Button
            onClick={handlePayNow}
            disabled={!plan?.priceId || isProcessing}
            className="w-full bg-[#008CFF] hover:bg-[#0077d9] disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-full py-3 h-12 text-base font-medium"
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <svg 
                  className="animate-spin h-5 w-5 text-white" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24"
                >
                  <circle 
                    className="opacity-25" 
                    cx="12" 
                    cy="12" 
                    r="10" 
                    stroke="currentColor" 
                    strokeWidth="4"
                  ></circle>
                  <path 
                    className="opacity-75" 
                    fill="currentColor" 
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Processing...
              </span>
            ) : (
              "Pay Now"
            )}
          </Button>

          {/* Sign In Link */}
          <p
            className={cn(
              "text-center text-sm",
              theme === "dark"
                ? "text-muted-foreground"
                : "text-[#696D8C]"
            )}
          >
            Already have an account?{" "}
            <a
              href="#"
              className={cn(
                "font-semibold hover:underline",
                theme === "dark"
                  ? "text-[#008CFF]"
                  : "text-[#008CFF]"
              )}
            >
              Sign In
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethod;
