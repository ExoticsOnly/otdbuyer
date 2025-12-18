// components/ContactSellerModal.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";

type ContactSellerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  dealerName?: string;
  listingId: string | number;
};

const ContactSellerModal = ({ isOpen, onClose, dealerName, listingId }: ContactSellerModalProps) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    note: "",
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Optional: keep, but also ensure we don't introduce horizontal scrollbars
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
      document.documentElement.style.overflowX = "hidden";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.documentElement.style.overflowX = "";
    };
  }, [isOpen]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "MESSAGE",
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          note: formData.note,
          listingId,
          status: "NEW",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message");
      }

      setShowSuccessModal(true);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    setFormData({ name: "", phone: "", email: "", note: "" });
    onClose();
  };

  const isFormValid = !!formData.name && !!formData.phone && !!formData.email;

  return (
    <>
      {/* Contact Form Modal */}
      <Dialog
        open={isOpen && !showSuccessModal}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        modal
      >
        <DialogContent
          className={[
            // width: fit viewport on mobile, cap on desktop
            "w-[95vw] sm:w-full max-w-[670px]",
            // height: scroll inside modal on small screens
            "max-h-[85dvh] overflow-y-auto overflow-x-hidden",
            // base
            "p-0 gap-0 bg-white dark:bg-[#282828] border border-[#E2E2E2] dark:border-[#424242]",
          ].join(" ")}
        >
          {/* Header */}
          <DialogHeader className="px-4 sm:px-8 pt-5 sm:pt-6 pb-0 min-w-0">
            <div className="flex flex-row justify-between items-start gap-3 min-w-0">
              <div className="flex flex-col items-start gap-0.5 min-w-0">
                <DialogTitle className="text-[22px] sm:text-[28px] font-bold leading-tight sm:leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-[#FFFFFF]">
                  Contact Seller
                </DialogTitle>

                {/* <DialogDescription className="text-sm sm:text-lg font-normal leading-6 sm:leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-[#B1B1B1] opacity-80">
                  Send the seller your query
                </DialogDescription> */}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 -mr-2 -mt-2 flex items-center justify-center hover:opacity-70 transition-opacity flex-shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-[#1C274C] dark:text-[#B1B1B1]" />
              </button>
            </div>
          </DialogHeader>

          {/* Form Content */}
          <div className="px-4 sm:px-8 py-6 sm:py-10 flex flex-col gap-4 min-w-0">
            {/* Name */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <label className="text-sm sm:text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Name
              </label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your Name"
                className="h-[46px] px-[18px] sm:px-[22px] py-3 bg-white dark:bg-[#1F1F1F] border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <label className="text-sm sm:text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Phone
              </label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Your Phone"
                className="h-[46px] px-[18px] sm:px-[22px] py-3 bg-white dark:bg-[#1F1F1F] border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <label className="text-sm sm:text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Email
              </label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Your Email"
                className="h-[46px] px-[18px] sm:px-[22px] py-3 bg-white dark:bg-[#1F1F1F] border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
              />
            </div>

            {/* Note */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <label className="text-sm sm:text-base font-normal leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Note
              </label>
              <Textarea
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                placeholder="Your Message"
                className="min-h-[140px] sm:min-h-[186px] p-4 sm:p-5 bg-[#F7F7F7] dark:bg-[#1F1F1F] border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] resize-none focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
              />
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="px-4 sm:px-8 pb-6 sm:pb-8">
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid || isSubmitting}
              className="w-full h-12 bg-[#008CFF] hover:bg-[#0077DD] text-white text-base font-medium leading-6 tracking-[-0.2px] rounded-[30px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Sending..." : "Send Message"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog
        open={showSuccessModal}
        onOpenChange={(open) => {
          if (!open) handleSuccessClose();
        }}
        modal
      >
        <DialogContent
          className={[
            "w-[95vw] sm:w-full max-w-[378px]",
            "overflow-x-hidden",
            "p-0 gap-0 bg-white dark:bg-[#282828] border border-[#E2E2E2] dark:border-[#424242]",
          ].join(" ")}
        >
          <div className="flex flex-col items-start p-5 sm:p-6 pb-7 sm:pb-8 gap-8 sm:gap-10 w-full min-w-0">
            <div className="flex flex-col justify-center items-center gap-1 w-full min-w-0">
              <h2 className="text-[22px] sm:text-[28px] font-bold leading-tight sm:leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-[#FFFFFF] text-center">
                Thank You
              </h2>
              <p className="text-sm sm:text-lg font-normal leading-6 sm:leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-[#B1B1B1] opacity-80 text-center">
                Your message has been sent
              </p>
            </div>

            <Button
              onClick={handleSuccessClose}
              className="w-full h-12 bg-[#22AD5C] hover:bg-[#1e9950] dark:bg-[#22AD5C] dark:hover:bg-[#1e9950] text-white text-base font-medium leading-6 tracking-[-0.2px] rounded-[30px]"
            >
              Okay
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ContactSellerModal;
