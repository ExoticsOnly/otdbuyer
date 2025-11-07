"use client";
import { useEffect, useState } from "react";
import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";


import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/Header";
import { getUserCheck } from "./actions";
import { ILayout } from "./types";
import { Price } from "@/types/priceItem"; // Import Price type
import CreateAccount from "./CreateAccount";
import Integrations from "./Integrations";
import ManagementSoftware from "./ManagementSoftware";
import Packages from "./Packages";
import PaymentMethod from "./PaymentMethod";
import RegisterDealer from "./RegisterDealer";
import { useTheme } from "next-themes";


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

  console.log("Layout Step:", step);
  console.log("Layout Plan:", plan);
  return (
    <>
      <Header />
      <div
        className={cn(
          "min-h-[calc(100vh-112px)] p-8 lg:px-60 lg:py-8 flex mb-20 mt-20",
          theme === "dark"
            ? "bg-background"
            : "bg-[#F7F7F7]"
        )}
      >
        <div className="w-full flex gap-6">
          {/* Sidebar */}
          <div className="w-96 flex-shrink-0">
            <Card
              className={cn(
                "p-6 border-none rounded-2xl",
                theme === "dark"
                  ? "bg-card"
                  : "bg-white"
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
                          theme === "dark"
                            ? "bg-[#008CFF]"
                            : "bg-[#008CFF]"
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


          {/* Main Content */}
          <div className="flex-1 space-y-4">
            {/* Pricing Card */}
            <Card
              className={cn(
                "p-6 border-none rounded-2xl",
                theme === "dark"
                  ? "bg-card"
                  : "bg-white"
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={cn(
                      "text-sm",
                      theme === "dark"
                        ? "text-muted-foreground"
                        : "text-[#737373]"
                    )}
                  >
                    Car Listing {plan?.nickname}
                  </p>
                  <p
                    className={cn(
                      "text-lg font-bold",
                      theme === "dark"
                        ? "text-foreground"
                        : "text-[#424242]"
                    )}
                  >
                    ${plan?.unit_amount}.00{" "}
                    <span className="text-sm font-normal">/monthly</span>
                  </p>
                </div>
                <Button
                  onClick={() => setStep(0)}
                  className="bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-full"
                >
                  Change Plan
                </Button>
              </div>
            </Card>


            {/* Content Card */}
            <Card
              className={cn(
                "p-6 border-none rounded-2xl",
                theme === "dark"
                  ? "bg-card"
                  : "bg-white"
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
  const [plan, setPlan] = useState<any>();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");

  console.log("Current Step:", step);
  console.log("Selected Plan:", plan);

  useEffect(() => {
    if (plan) {
      (async () => {
        const auth = await getUserCheck();


        if (auth.companyId) {
          setStep(3);
        } else if (auth.email && auth.id) {
          setStep(2);
        }
      })();
    }
  }, [plan]);


  return (
    <>
      {step === 0 && <Packages {...{ setPlan, setStep }} />}
      {step === 1 && <CreateAccount {...{ plan, setStep, email, setEmail }} />}
      {step > 1 && (
        <Layout {...{ plan, step, setStep }}> 
          {step === 2 && <RegisterDealer {...{ setStep }} />}
          {step === 3 && <ManagementSoftware {...{ setStep }} />}
          {step === 4 && <Integrations {...{ setStep }} />}
          {step === 5 && <PaymentMethod {...{ plan, email }} />}
        </Layout>
      )}
    </>
  );
};


export default Signup;
