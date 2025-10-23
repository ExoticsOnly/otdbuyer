"use client";
import { useEffect, useState } from "react";
import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getUserCheck } from "./actions";
import { ILayout } from "./types";
import CreateAccount from "./CreateAccount";
import Integrations from "./Integrations";
import ManagementSoftware from "./ManagementSoftware";
import Packages from "./Packages";
import PaymentMethod from "./PaymentMethod";
import RegisterDealer from "./RegisterDealer";

const sidebarData = [
  {
    title: "Create Account",
    subtitle: "Signup to create your dealer account.",
  },
  {
    title: "Register as a dealer",
    subtitle: "Join our network and start selling.",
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

const Layout = ({ children, plan, step, setStep }: ILayout) => (
  <div className="min-h-screen p-8 lg:px-24 lg:py-8">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar */}
      <div className="lg:col-span-4">
        <Card className="p-6">
          <div className="space-y-6">
            {sidebarData.map(({ title, subtitle }, idx) => (
              <div
                key={idx}
                onClick={() => step > idx + 1 && setStep(idx + 1)}
                className={cn(
                  "flex gap-3 cursor-pointer transition-colors",
                  step <= idx + 1 && "cursor-default"
                )}
              >
                <div className="flex-shrink-0 mt-1">
                  {step > idx + 1 ? (
                    <Check className="w-5 h-5 text-blue-500" />
                  ) : (
                    <Circle
                      className={cn(
                        "w-5 h-5",
                        step >= idx + 1 ? "text-blue-500 fill-blue-500" : "text-gray-400"
                      )}
                    />
                  )}
                </div>
                <div>
                  <p
                    className={cn(
                      "font-bold text-sm",
                      step >= idx + 1 ? "text-blue-500" : "text-gray-700"
                    )}
                  >
                    {title}
                  </p>
                  <p className="text-sm text-gray-600">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <div className="lg:col-span-8 space-y-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                Car Listing {plan?.listings}
              </p>
              <p className="text-lg font-bold">
                ${plan?.monthly}.00 <span className="text-sm font-normal">/monthly</span>
              </p>
            </div>
            <Button onClick={() => setStep(0)}>Change Plan</Button>
          </div>
        </Card>
        <Card className="p-6">{children}</Card>
      </div>
    </div>
  </div>
);

const Signup = () => {
  const [plan, setPlan] = useState<object | undefined>();
  const [step, setStep] = useState(0);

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
      {step > 0 && (
        <Layout {...{ plan, step, setStep }}>
          {step === 1 && <CreateAccount {...{ plan, setStep }} />}
          {step === 2 && <RegisterDealer {...{ setStep }} />}
          {step === 3 && <ManagementSoftware {...{ setStep }} />}
          {step === 4 && <Integrations />}
          {step === 5 && <PaymentMethod />}
        </Layout>
      )}
    </>
  );
};

export default Signup;
