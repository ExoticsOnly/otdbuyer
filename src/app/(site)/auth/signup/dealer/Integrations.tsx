"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Integration } from "../../../../components";
import { socialIntegrations } from "../../../../components/Integration";

const Integrations = ({ setStep }: any) => {
  const [formData, setFormData] = useState({ socialIntegrations: [] });

  const handleClick = () => {
    console.log("clicked");
    setStep(6);
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-3 dark:text-white">Set Up Integrations</h1>
        <p className="text-gray-600">
          Integrate text messaging, Facebook Messenger, and WhatsApp to
          streamline communication.
        </p>
      </div>

      <div className="space-y-4 mb-6">
        {socialIntegrations.map(({ logo, name, onClick, subtitle }, idx) => (
          <Integration
            key={idx}
            {...{ logo, name, subtitle, idx }}
            onClick={() => {
              if (typeof onClick === "function") {
                onClick();
              }
            }}
          />
        ))}
      </div>

      <Button onClick={handleClick} className="w-full bg-[#008CFF] dark:bg-[#008CFF] hover:bg-[#008CFF] hover:dark:bg-[#008CFF] text-white" size="lg">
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

export default Integrations;
