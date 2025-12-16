// components/FastPass/FastPassModalManager.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useFastPass } from "@/app/context/FastPassContext";

import TermsAndConditions from "./TermsAndConditions";
import BuyerDetails from "./BuyerDetails";
import SetAppointment from "./SetAppointment";
import PaymentMethod from "./PaymentMethod";
// import FastPassStep4 from "./FastPassStep4"; // <-- pick ONE for step 4
import FastPassStep5 from "./FastPassStep5";
import FastPassStep6 from "./FastPassStep6";
import FastPassStep7 from "./FastPassStep7";

interface FastPassModalManagerProps {
  isOpen: boolean;
  onClose: () => void;
  vehicleData?: {
    year: string;
    make: string;
    model: string;
    trim?: string;
    engine?: string;
    image?: string;
  };
  listingId?: number;
}

export default function FastPassModalManager({
  isOpen,
  onClose,
  vehicleData,
  listingId,
}: FastPassModalManagerProps) {
  const { currentStep } = useFastPass();

  const [cosignerIdFile, setCosignerIdFile] = useState<File | null>(null);
  const [yourIdFile, setYourIdFile] = useState<File | null>(null);

  // Prevent background scroll (and avoid accidental horizontal scrollbars)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    const prevOverflowX = document.documentElement.style.overflowX;

    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.documentElement.style.overflowX = prevOverflowX;
    };
  }, [isOpen]);

  const Step = useMemo(() => {
    switch (currentStep) {
      case 1:
        return (
          <TermsAndConditions
            isOpen={true}
            onClose={onClose}
          />
        );

      case 2:
        return (
          <BuyerDetails
            isOpen={true}
            onClose={onClose}
            vehicleData={vehicleData}
            yourIdFile={yourIdFile}
            setYourIdFile={setYourIdFile}
          />
        );

      case 3:
        return (
          <SetAppointment
            isOpen={true}
            onClose={onClose}
            vehicleData={vehicleData}
          />
        );

      case 4:
        // IMPORTANT: only render ONE "step 4" component
        return (
          <PaymentMethod
            isOpen={true}
            onClose={onClose}
            vehicleData={vehicleData}
          />
        );

      case 5:
        return (
          <FastPassStep5
            isOpen={true}
            onClose={onClose}
            vehicleData={vehicleData}
            cosignerIdFile={cosignerIdFile}
            setCosignerIdFile={setCosignerIdFile}
          />
        );

      case 6:
        return (
          <FastPassStep6
            isOpen={true}
            onClose={onClose}
            vehicleData={vehicleData}
            listingId={listingId}
            cosignerIdFile={cosignerIdFile}
            yourIdFile={yourIdFile}
          />
        );

      case 7:
        return <FastPassStep7 isOpen={true} onClose={onClose} />;

      default:
        return null;
    }
  }, [
    currentStep,
    onClose,
    vehicleData,
    listingId,
    cosignerIdFile,
    yourIdFile,
  ]);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      modal
    >
      <DialogContent
        className={[
          // width: fit viewport on mobile
          "w-[95vw] sm:w-full",
          // choose a reasonable cap; adjust if you want bigger
          "max-w-[900px] md:max-w-[980px]",
          // height: scroll *inside* the modal
          "max-h-[90dvh] overflow-y-auto overflow-x-hidden",
          // base
          "p-0",
        ].join(" ")}
      >
        {Step}
      </DialogContent>
    </Dialog>
  );
}
