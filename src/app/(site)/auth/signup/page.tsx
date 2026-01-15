"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/Header";
import CreateAccount from "./dealer/CreateAccount";
import Integrations from "./dealer/Integrations";
import ManagementSoftware from "./dealer/ManagementSoftware";
import Packages from "./dealer/Packages";
import PaymentMethod from "./dealer/PaymentMethod";
import RegisterDealer from "./dealer/RegisterDealer";
import { useTheme } from "next-themes";
import ChooseYourPurpose from "./ChooseYourPurpose";
import { signIn } from "next-auth/react";


export const clearDealerSignupData = () => {
  localStorage.removeItem('selectedDealerPlan');
  localStorage.removeItem('dealerSignupStep');
  localStorage.removeItem('dealerFormData');
  localStorage.removeItem('dealerLicenseFile');
  localStorage.removeItem('integrationDealer');
  localStorage.removeItem('dealerCenterId');
  localStorage.removeItem('integrationsFormData');
  localStorage.removeItem('connectedIntegrations');
  localStorage.removeItem('verificationState');
  console.log('Cleared all dealer signup data including integrations');
};


const sidebarData = [
  {
    title: "Create Account",
    subtitle: "Sign up to create your dealer account.",
  },
  {
    title: "Register as a dealer",
    subtitle: "Join our network and start selling today.",
  },
  {
    title: "Dealer Management Software",
    subtitle: "Manage your inventory and sales seamlessly.",
  },
  {
    title: "Dealer Listing Integration",
    subtitle: "Choose Dealer Listing Software",
  },
    {
    title: "Set Up Integration",
    subtitle: "Connect your systems for smooth operations.",
  },
  {
    title: "Payment Method",
    subtitle: "Add your payment method to complete the process.",
  },
];

const Layout = ({ children, plan, step, setStep }: any) => {
  const { theme } = useTheme();

  return (
    <>
      <Header />
      <div
        className={cn(
          "min-h-min p-4 sm:p-6 md:p-8 lg:px-60 lg:py-8 flex mb-40 sm:mb-48 md:mb-56 mt-16 sm:mt-20 rounded-sm",
          theme === "dark" ? "bg-background" : "bg-[#F7F7F7]"
        )}
      >
        <div className="w-full flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Sidebar - Hidden on mobile/tablet, visible on desktop */}
          <div className="hidden lg:block lg:w-96 flex-shrink-0 self-start lg:sticky lg:top-28">
            <Card
              className={cn(
                "p-6 border-none rounded-2xl",
                theme === "dark" ? "bg-[#282828]" : "bg-white"
              )}
            >
              <div className="space-y-6 relative">
                {sidebarData.map(({ title, subtitle }, idx) => (
                  <div key={idx} className="relative">
                    {/* Connector Line */}
                    {idx < sidebarData.length - 1 && (
                      <div
                        className={cn(
                          "absolute left-2.5 top-10 w-0.5 h-16",
                          theme === "dark" ? "bg-[#008CFF]" : "bg-[#008CFF]"
                        )}
                      />
                    )}

                    <div
                      onClick={() => step > idx + 1 && setStep(idx + 1)}
                      className={cn(
                        "flex gap-3 relative z-10",
                        step > idx + 1 && "cursor-pointer"
                      )}
                    >
                      <div className="flex-shrink-0 mt-1">
                        {step > idx + 1 ? (
                          <Check className="w-5 h-5 text-[#008CFF]" />
                        ) : (
                          <Circle
                            className={cn(
                              "w-5 h-5",
                              step >= idx + 1
                                ? "text-[#008CFF] fill-[#008CFF]"
                                : theme === "dark"
                                  ? "text-muted-foreground"
                                  : "text-gray-300"
                            )}
                          />
                        )}
                      </div>
                      <div>
                        <p
                          className={cn(
                            "font-bold text-sm",
                            step >= idx + 1
                              ? "text-[#008CFF]"
                              : theme === "dark"
                                ? "text-muted-foreground"
                                : "text-[#737373]"
                          )}
                        >
                          {title}
                        </p>
                        <p
                          className={cn(
                            "text-sm",
                            theme === "dark"
                              ? "text-muted-foreground"
                              : "text-[#737373]"
                          )}
                        >
                          {subtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Mobile Progress Indicator - Visible only on mobile/tablet */}
          <div className="block lg:hidden">
            <Card
              className={cn(
                "p-4 border-none rounded-2xl",
                theme === "dark" ? "bg-[#282828]" : "bg-white"
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={cn(
                      "text-xs sm:text-sm font-medium",
                      theme === "dark" ? "text-foreground" : "text-[#424242]"
                    )}
                  >
                    Step {step} of {sidebarData.length}
                  </p>
                  <p
                    className={cn(
                      "text-xs",
                      theme === "dark"
                        ? "text-muted-foreground"
                        : "text-[#737373]"
                    )}
                  >
                    {sidebarData[step - 1]?.title}
                  </p>
                </div>
                {/* Progress Bar */}
                <div className="flex items-center gap-1">
                  {sidebarData.map((_, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "h-2 w-8 sm:w-10 rounded-full transition-colors",
                        step > idx
                          ? "bg-[#008CFF]"
                          : theme === "dark"
                            ? "bg-muted"
                            : "bg-gray-200"
                      )}
                    />
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1 space-y-4 min-w-0 min-h-min">
            {/* Pricing Card */}
            {plan && (
              <Card
                className={cn(
                  "p-4 sm:p-6 border-none rounded-2xl",
                  theme === "dark" ? "bg-[#282828]" : "bg-white"
                )}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                  <div>
                    <p
                      className={cn(
                        "text-xs sm:text-sm",
                        theme === "dark"
                          ? "text-muted-foreground"
                          : "text-[#737373]"
                      )}
                    >
                      Car Listing {plan?.nickname}
                    </p>
                    <p
                      className={cn(
                        "text-base sm:text-lg font-bold",
                        theme === "dark" ? "text-foreground" : "text-[#424242]"
                      )}
                    >
                      ${plan?.unit_amount}.00{" "}
                      <span className="text-xs sm:text-sm font-normal">/monthly</span>
                    </p>
                  </div>
                  <Button
                    onClick={() => setStep(2)}
                    className="bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-full w-full sm:w-auto"
                  >
                    Change Plan
                  </Button>
                </div>
              </Card>
            )}

            {/* Content Card */}
            <Card
              className={cn(
                "p-4 sm:p-6 border-none rounded-2xl",
                theme === "dark" ? "bg-[#282828]" : "bg-white"
              )}
            >
              {children}
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

const Signup = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session, update } = useSession();

  // Get step from URL, default to 0
  const urlStep = parseInt(searchParams.get("step") || "0", 10);

  const [plan, setPlan] = useState<any>();
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [purpose, setPurpose] = useState<"sell" | "buy" | "dealer">();
  const [isInitialized, setIsInitialized] = useState(false);

  // Load plan and step from localStorage on mount (only once)
  useEffect(() => {
    const savedPlan = localStorage.getItem('selectedDealerPlan');
    const savedStep = localStorage.getItem('dealerSignupStep');
    
    if (savedPlan) {
      try {
        const parsedPlan = JSON.parse(savedPlan);
        setPlan(parsedPlan);
        console.log('Loaded plan from localStorage:', parsedPlan);
      } catch (error) {
        console.error('Error parsing saved plan:', error);
        localStorage.removeItem('selectedDealerPlan');
      }
    }

    // If there's a saved step and no URL step, restore the saved step
    if (savedStep && urlStep === 0) {
      const parsedStep = parseInt(savedStep, 10);
      if (!isNaN(parsedStep) && parsedStep > 0) {
        console.log('Restoring step from localStorage:', parsedStep);
        setStepInternal(parsedStep);
      }
    }

    setIsInitialized(true);
  }, []);

  // Internal function to update step in URL and localStorage
  const setStepInternal = (newStep: number) => {
    // Save to localStorage
    localStorage.setItem('dealerSignupStep', newStep.toString());
    
    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    params.set("step", newStep.toString());
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Public setStep function
  const setStep = (newStep: number) => {
    setStepInternal(newStep);
  };

  // Get current step from URL
  const step = urlStep;

  // Update localStorage when URL step changes
  useEffect(() => {
    if (isInitialized && step >= 0) {
      localStorage.setItem('dealerSignupStep', step.toString());
    }
  }, [step, isInitialized]);

  // This effect should ONLY run when plan is explicitly set by user action
  // NOT when loaded from localStorage
  const planSetByUser = React.useRef(false);
  
  useEffect(() => {
    // Only run this if plan was just set by user (not from localStorage)
    if (plan && planSetByUser.current) {
      (async () => {
        if (session?.user) {
          setStep(3);
        } else {
          setStep(2);
        }
      })();
      planSetByUser.current = false; // Reset flag
    }
  }, [plan]);

  // Wrapper for setPlan that marks it as user action
  const setPlanAndNavigate = (newPlan: any) => {
    planSetByUser.current = true;
    setPlan(newPlan);
  };

  const onChoose = async (purpose: "sell" | "buy" | "dealer") => {
    console.log("Chosen Purpose:", purpose);

    try {
      // Get email from session
      const email = session?.user?.email;

      if (!email) {
        console.error("No email found in session");
        return;
      }

      // Determine role based on purpose
      const role = purpose === "dealer" ? "DEALER" : "USER";

      if (role !== "DEALER") {
        // Call the update role API
        const response = await fetch("/api/v1/update-user-role", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            role,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          console.error("Failed to update role:", error.message);
          return;
        }

        const data = await response.json();
        console.log("Role updated successfully:", data);
      }

      // Navigate based on purpose
      if (purpose === "dealer") {
        // Update session and continue dealer flow
        await update();
        setPurpose(purpose);
        setStep(2);
      } else {
        // Use fetchSession provider to refresh the session without password
        await signIn("fetchSession", {
          email: email,
          redirect: false,
        });

        // Small delay to ensure session is refreshed
        await new Promise(resolve => setTimeout(resolve, 500));

        // Clear any saved dealer data if user chose not to be a dealer
        clearDealerSignupData();

        // Now redirect
        window.location.href = "/find-your-car?page=1";
      }
    } catch (error) {
      console.error("Error updating role:", error);
    }
  };

  // Only clear data when explicitly going back to step 0 (starting over)
  useEffect(() => {
    if (step === 0) {
      clearDealerSignupData();
    }
  }, [step]);

  return (
    <section className="w-screen h-screen bg-[#F7F7F7] dark:bg-background">
      {step === 0 && (
        <CreateAccount
          {...{
            setStep,
            password,
            setPassword,
            firstName,
            setFirstName,
            lastName,
            setLastName,
          }}
        />
      )}

      {step === 1 && <ChooseYourPurpose {...{ setStep, onChoose }} />}
      {step === 2 && <Packages setPlan={setPlanAndNavigate} setStep={setStep} />}
      {step > 2 && (
        <Layout {...{ plan, step, setStep }}>
          {step === 3 && <RegisterDealer {...{ setStep }} />}
          {step === 4 && <ManagementSoftware {...{ setStep }} />}
          {step === 5 && <Integrations {...{ setStep }} />}
          {step === 6 && <PaymentMethod {...{ plan, onComplete: clearDealerSignupData }} />}
        </Layout>
      )}
    </section>
  );
};

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <Signup />
    </Suspense>
  );
}
