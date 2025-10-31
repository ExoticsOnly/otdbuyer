"use client";
import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { putCompany } from "./actions";

const mgmtIntegrations = [
  { logo: "/assets/signup/dealercenter.png", name: "Dealer Center" },
  { logo: "/assets/signup/carsforsale.png", name: "CarsForSale.com" },
  { logo: "/assets/signup/frazer.png", name: "Frazer" },
  { logo: "/assets/signup/dealersocket.png", name: "Dealer Socket" },
  { logo: "/assets/signup/autoraptor.png", name: "Auto Raptor" },
];

const ManagementSoftware = ({
  setStep,
}: {
  setStep: (value: number) => void;
}) => {
  const [integrationDealer, setIntegrationDealer] = useState("");

  const submit = async () => {
    const update = await putCompany({ integrationDealer });
    if (update) {
      setStep(4);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-3">
          Select Your Dealer Management Software
        </h1>
        <p className="text-gray-600">
          Choose the software your dealership uses so we can ensure proper
          integration.
        </p>
      </div>

      <div className="space-y-3 mb-6">
        {mgmtIntegrations.map(({ logo, name }, idx) => (
          <Card
            key={idx}
            className={cn(
              "p-4 cursor-pointer transition-all hover:shadow-md",
              name === integrationDealer && "border-blue-500 border-2 bg-blue-50",
              name !== "Dealer Center" && "opacity-50 cursor-not-allowed"
            )}
            onClick={() => {
              if (name === "Dealer Center") {
                setIntegrationDealer(name);
              }
            }}
          >
            <div className="flex items-center gap-4">
              <Image
                src={logo}
                alt={name}
                width={42}
                height={42}
                className="object-contain"
              />
              <span className="font-medium">{name}</span>
            </div>
          </Card>
        ))}
      </div>

      <Button onClick={submit} className="w-full" size="lg">
        Next
      </Button>

      <p className="text-center text-sm text-gray-600 mt-6">
        Already have an account?{" "}
        <a href="/login" className="text-blue-600 hover:underline">
          Sign In
        </a>
      </p>
    </div>
  );
};

export default ManagementSoftware;
