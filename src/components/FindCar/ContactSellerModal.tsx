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

type FormErrors = {
  name?: string;
  phone?: string;
  email?: string;
};

const ContactSellerModal = ({ isOpen, onClose, dealerName, listingId }: ContactSellerModalProps) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    note: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  // Validation functions
  const validateName = (name: string): string | undefined => {
    if (!name.trim()) return "Name is required";
    if (name.trim().length < 2) return "Name must be at least 2 characters";
    if (name.trim().length > 50) return "Name must be less than 50 characters";
    if (!/^[a-zA-Z\s]+$/.test(name)) return "Name can only contain letters and spaces";
    return undefined;
  };

  const validatePhone = (phone: string): string | undefined => {
    if (!phone.trim()) return "Phone number is required";
    
    // Remove all non-digit characters
    const digitsOnly = phone.replace(/\D/g, "");
    
    // US phone numbers should have exactly 10 digits (without country code) or 11 digits (with country code 1)
    if (digitsOnly.length === 10) {
      // Valid 10-digit US number
      const areaCode = digitsOnly.substring(0, 3);
      // Check for valid area code (cannot start with 0 or 1)
      if (areaCode[0] === "0" || areaCode[0] === "1") {
        return "Invalid US area code";
      }
      return undefined;
    } else if (digitsOnly.length === 11) {
      // Check if it starts with 1 (US country code)
      if (digitsOnly[0] !== "1") {
        return "11-digit number must start with 1 (US country code)";
      }
      const areaCode = digitsOnly.substring(1, 4);
      if (areaCode[0] === "0" || areaCode[0] === "1") {
        return "Invalid US area code";
      }
      return undefined;
    } else if (digitsOnly.length < 10) {
      return "US phone number must be 10 digits";
    } else {
      return "Invalid US phone number format";
    }
  };

  const validateEmail = (email: string): string | undefined => {
    if (!email.trim()) return "Email is required";
    
    // RFC 5322 compliant email regex (simplified but comprehensive)
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address (e.g., user@example.com)";
    }
    
    // Additional checks
    const [localPart, domain] = email.split("@");
    
    // Check local part length
    if (localPart.length > 64) {
      return "Email username is too long";
    }
    
    // Check domain has at least one dot and valid TLD
    if (!domain || !domain.includes(".")) {
      return "Email must include a valid domain (e.g., @example.com)";
    }
    
    const domainParts = domain.split(".");
    const tld = domainParts[domainParts.length - 1];
    
    // Check TLD length (must be at least 2 characters)
    if (tld.length < 2) {
      return "Invalid email domain extension";
    }
    
    // Check for consecutive dots
    if (email.includes("..")) {
      return "Email cannot contain consecutive dots";
    }
    
    // Check for leading/trailing dots
    if (localPart.startsWith(".") || localPart.endsWith(".")) {
      return "Email username cannot start or end with a dot";
    }
    
    if (email.length > 254) {
      return "Email address is too long";
    }
    
    return undefined;
  };

  // Format phone number as user types (US format)
  const formatPhoneNumber = (value: string): string => {
    // Remove all non-digit characters
    const digitsOnly = value.replace(/\D/g, "");
    
    // Format based on length
    if (digitsOnly.length <= 3) {
      return digitsOnly;
    } else if (digitsOnly.length <= 6) {
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`;
    } else if (digitsOnly.length <= 10) {
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
    } else if (digitsOnly.length === 11 && digitsOnly[0] === "1") {
      return `+1 (${digitsOnly.slice(1, 4)}) ${digitsOnly.slice(4, 7)}-${digitsOnly.slice(7, 11)}`;
    } else {
      // Limit to 10 digits if no country code
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6, 10)}`;
    }
  };

  // Validate form and update errors
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      name: validateName(formData.name),
      phone: validatePhone(formData.phone),
      email: validateEmail(formData.email),
    };

    setErrors(newErrors);
    return !newErrors.name && !newErrors.phone && !newErrors.email;
  };

  // Handle field blur
  const handleBlur = (field: keyof typeof formData) => {
    setTouched({ ...touched, [field]: true });

    // Validate specific field
    let error: string | undefined;
    switch (field) {
      case "name":
        error = validateName(formData.name);
        break;
      case "phone":
        error = validatePhone(formData.phone);
        break;
      case "email":
        error = validateEmail(formData.email);
        break;
    }

    setErrors({ ...errors, [field]: error });
  };

  // Handle input change
  const handleChange = (field: keyof typeof formData, value: string) => {
    // Format phone number as user types
    if (field === "phone") {
      const formatted = formatPhoneNumber(value);
      setFormData({ ...formData, [field]: formatted });
    } else {
      setFormData({ ...formData, [field]: value });
    }

    // Clear error when user starts typing after touching the field
    if (touched[field]) {
      let error: string | undefined;
      switch (field) {
        case "name":
          error = validateName(value);
          break;
        case "phone":
          error = validatePhone(value);
          break;
        case "email":
          error = validateEmail(value);
          break;
      }
      setErrors({ ...errors, [field]: error });
    }
  };

  const handleSubmit = async () => {
    // Mark all fields as touched
    setTouched({ name: true, phone: true, email: true });

    // Validate form
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "MESSAGE",
          name: formData.name.trim(),
          phone: formData.phone.replace(/\D/g, ""), // Store only digits
          email: formData.email.trim().toLowerCase(), // Normalize email
          note: formData.note.trim(),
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
      alert("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    setFormData({ name: "", phone: "", email: "", note: "" });
    setErrors({});
    setTouched({});
    onClose();
  };

  const isFormValid = 
    formData.name.trim() && 
    formData.phone.trim() && 
    formData.email.trim() &&
    !errors.name &&
    !errors.phone &&
    !errors.email;

  return (
    <>
      {/* Contact Form Modal */}
      <Dialog
        open={isOpen && !showSuccessModal}
        onOpenChange={(open) => {
          if (!open) {
            onClose();
            // Reset form on close
            setFormData({ name: "", phone: "", email: "", note: "" });
            setErrors({});
            setTouched({});
          }
        }}
        modal
      >
        <DialogContent
          className={[
            "w-[95vw] sm:w-full max-w-[670px]",
            "max-h-[85dvh] overflow-y-auto overflow-x-hidden",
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
                Name <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                onBlur={() => handleBlur("name")}
                placeholder="Your Name"
                className={`h-[46px] px-[18px] sm:px-[22px] py-3 bg-white dark:bg-background border rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] focus-visible:ring-[#008CFF] focus-visible:ring-offset-0 ${
                  touched.name && errors.name
                    ? "border-red-500 dark:border-red-500"
                    : "border-[#E2E2E2] dark:border-[#4B4B4B]"
                }`}
              />
              {touched.name && errors.name && (
                <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <label className="text-sm sm:text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Phone <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                onBlur={() => handleBlur("phone")}
                placeholder="(555) 123-4567"
                type="tel"
                maxLength={18} // +1 (555) 123-4567 format
                className={`h-[46px] px-[18px] sm:px-[22px] py-3 bg-white dark:bg-background border rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] focus-visible:ring-[#008CFF] focus-visible:ring-offset-0 ${
                  touched.phone && errors.phone
                    ? "border-red-500 dark:border-red-500"
                    : "border-[#E2E2E2] dark:border-[#4B4B4B]"
                }`}
              />
              {touched.phone && errors.phone && (
                <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <label className="text-sm sm:text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Email <span className="text-red-500">*</span>
              </label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                placeholder="user@example.com"
                className={`h-[46px] px-[18px] sm:px-[22px] py-3 bg-white dark:bg-background border rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] focus-visible:ring-[#008CFF] focus-visible:ring-offset-0 ${
                  touched.email && errors.email
                    ? "border-red-500 dark:border-red-500"
                    : "border-[#E2E2E2] dark:border-[#4B4B4B]"
                }`}
              />
              {touched.email && errors.email && (
                <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                  {errors.email}
                </p>
              )}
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
                maxLength={500}
                className="min-h-[140px] sm:min-h-[186px] p-4 sm:p-5 bg-[#F7F7F7] dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-[#FFFFFF] placeholder:text-[#B1B1B1] dark:placeholder:text-[#7A7A7A] resize-none focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
              />
              <p className="text-xs text-[#737373] dark:text-[#7A7A7A] text-right">
                {formData.note.length}/500
              </p>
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
