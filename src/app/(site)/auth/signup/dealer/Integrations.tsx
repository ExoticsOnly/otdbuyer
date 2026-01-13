"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Integration } from "../../../../components";
import { socialIntegrations } from "../../../../components/Integration";
import { updateFacebookPageId, updateWhatsappBusinessNumber, updateTextNumber } from "@/app/actions/user";
import toast from "react-hot-toast";

const Integrations = ({ setStep }: any) => {
  const [formData, setFormData] = useState({
    textNumber: "",
    facebookPageId: "",
    whatsappNumber: "",
  });
  const [connectedIntegrations, setConnectedIntegrations] = useState({
    text: false,
    facebook: false,
    whatsapp: false,
  });
  const [loadingStates, setLoadingStates] = useState({
    text: false,
    facebook: false,
    whatsapp: false,
  });
  const [errors, setErrors] = useState({
    textNumber: "",
    facebookPageId: "",
    whatsappNumber: "",
  });

  // Validation functions
  const validateUSPhoneNumber = (phone: string): boolean => {
    const cleaned = phone.replace(/[^\d+]/g, '');
    const usPhoneRegex = /^(\+?1)?(\d{10})$/;
    return usPhoneRegex.test(cleaned);
  };

  const validateFacebookPageId = (pageId: string): boolean => {
    const pageIdRegex = /^\d{12,15}$/;
    return pageIdRegex.test(pageId.trim());
  };

  const formatPhoneNumber = (phone: string): string => {
    const cleaned = phone.replace(/[^\d+]/g, '');
    const digits = cleaned.replace(/\D/g, '');
    
    if (digits.length === 10) {
      return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length === 11 && digits[0] === '1') {
      return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    
    return phone;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const handlePhoneBlur = (field: "textNumber" | "whatsappNumber") => {
    const value = formData[field].trim();
    
    if (value && !validateUSPhoneNumber(value)) {
      setErrors(prev => ({
        ...prev,
        [field]: "Please enter a valid US phone number (e.g., +1 555-123-4567)"
      }));
    } else if (value) {
      const formatted = formatPhoneNumber(value);
      setFormData(prev => ({
        ...prev,
        [field]: formatted
      }));
    }
  };

  const handleFacebookPageIdBlur = () => {
    const value = formData.facebookPageId.trim();
    
    if (value && !validateFacebookPageId(value)) {
      setErrors(prev => ({
        ...prev,
        facebookPageId: "Please enter a valid Facebook Page ID (12-15 digits, e.g., 119143372096)"
      }));
    }
  };

  // Handle individual integration connection
  const handleConnectText = async () => {
    if (!formData.textNumber.trim()) {
      setErrors(prev => ({ ...prev, textNumber: "Text number is required" }));
      toast.error("Please enter a text number");
      return;
    }

    if (!validateUSPhoneNumber(formData.textNumber)) {
      setErrors(prev => ({ ...prev, textNumber: "Please enter a valid US phone number" }));
      toast.error("Please enter a valid US phone number");
      return;
    }

    setLoadingStates(prev => ({ ...prev, text: true }));

    try {
      const result = await updateTextNumber(formData.textNumber.trim());
      if (result.success) {
        setConnectedIntegrations(prev => ({ ...prev, text: true }));
        toast.success("Text messaging connected successfully!");
      } else {
        toast.error(result.error || "Failed to connect text messaging");
      }
    } catch (error) {
      console.error("Error connecting text messaging:", error);
      toast.error("Failed to connect text messaging");
    } finally {
      setLoadingStates(prev => ({ ...prev, text: false }));
    }
  };

  const handleConnectFacebook = async () => {
    if (!formData.facebookPageId.trim()) {
      setErrors(prev => ({ ...prev, facebookPageId: "Facebook Page ID is required" }));
      toast.error("Please enter a Facebook Page ID");
      return;
    }

    if (!validateFacebookPageId(formData.facebookPageId)) {
      setErrors(prev => ({ ...prev, facebookPageId: "Please enter a valid Facebook Page ID (12-15 digits)" }));
      toast.error("Please enter a valid Facebook Page ID");
      return;
    }

    setLoadingStates(prev => ({ ...prev, facebook: true }));

    try {
      const result = await updateFacebookPageId(formData.facebookPageId.trim());
      if (result.success) {
        setConnectedIntegrations(prev => ({ ...prev, facebook: true }));
        toast.success("Facebook Messenger connected successfully!");
      } else {
        toast.error(result.error || "Failed to connect Facebook Messenger");
      }
    } catch (error) {
      console.error("Error connecting Facebook:", error);
      toast.error("Failed to connect Facebook Messenger");
    } finally {
      setLoadingStates(prev => ({ ...prev, facebook: false }));
    }
  };

  const handleConnectWhatsApp = async () => {
    if (!formData.whatsappNumber.trim()) {
      setErrors(prev => ({ ...prev, whatsappNumber: "WhatsApp number is required" }));
      toast.error("Please enter a WhatsApp number");
      return;
    }

    if (!validateUSPhoneNumber(formData.whatsappNumber)) {
      setErrors(prev => ({ ...prev, whatsappNumber: "Please enter a valid US phone number" }));
      toast.error("Please enter a valid US phone number");
      return;
    }

    setLoadingStates(prev => ({ ...prev, whatsapp: true }));

    try {
      const result = await updateWhatsappBusinessNumber(formData.whatsappNumber.trim());
      if (result.success) {
        setConnectedIntegrations(prev => ({ ...prev, whatsapp: true }));
        toast.success("WhatsApp connected successfully!");
      } else {
        toast.error(result.error || "Failed to connect WhatsApp");
      }
    } catch (error) {
      console.error("Error connecting WhatsApp:", error);
      toast.error("Failed to connect WhatsApp");
    } finally {
      setLoadingStates(prev => ({ ...prev, whatsapp: false }));
    }
  };

  const handleNext = () => {
    setStep(6);
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-3 dark:text-white">Set Up Integrations</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Integrate text messaging, Facebook Messenger, and WhatsApp to
          streamline communication.
        </p>
      </div>

      <div className="space-y-6 mb-6">
        {/* Text Messaging Integration */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <Integration
            {...socialIntegrations[0]}
            idx={0}
            isConnected={connectedIntegrations.text}
            isLoading={loadingStates.text}
            onClick={handleConnectText}
          />
          
          <div className="mt-4 pl-0 md:pl-14 space-y-2">
            <Label htmlFor="textNumber" className="text-sm font-medium">
              Text Number
            </Label>
            <Input
              id="textNumber"
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={formData.textNumber}
              onChange={(e) => handleInputChange("textNumber", e.target.value)}
              onBlur={() => handlePhoneBlur("textNumber")}
              disabled={connectedIntegrations.text}
              className={`${errors.textNumber ? "border-red-500" : ""} ${connectedIntegrations.text ? "bg-gray-100 dark:bg-gray-800" : ""}`}
            />
            {errors.textNumber ? (
              <p className="text-xs text-red-500">{errors.textNumber}</p>
            ) : (
              <p className="text-xs text-gray-500">
                Enter your US business text messaging number
              </p>
            )}
          </div>
        </div>

        {/* Facebook Messenger Integration */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <Integration
            {...socialIntegrations[1]}
            idx={1}
            isConnected={connectedIntegrations.facebook}
            isLoading={loadingStates.facebook}
            onClick={handleConnectFacebook}
          />
          
          <div className="mt-4 pl-0 md:pl-14 space-y-2">
            <Label htmlFor="facebookPageId" className="text-sm font-medium">
              Facebook Page ID
            </Label>
            <Input
              id="facebookPageId"
              type="text"
              placeholder="119143372096"
              value={formData.facebookPageId}
              onChange={(e) => handleInputChange("facebookPageId", e.target.value)}
              onBlur={handleFacebookPageIdBlur}
              disabled={connectedIntegrations.facebook}
              className={`${errors.facebookPageId ? "border-red-500" : ""} ${connectedIntegrations.facebook ? "bg-gray-100 dark:bg-gray-800" : ""}`}
            />
            {errors.facebookPageId ? (
              <p className="text-xs text-red-500">{errors.facebookPageId}</p>
            ) : (
              <p className="text-xs text-gray-500">
                Find your Page ID in Facebook Page Settings → About (12-15 digits)
              </p>
            )}
          </div>
        </div>

        {/* WhatsApp Integration */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <Integration
            {...socialIntegrations[2]}
            idx={2}
            isConnected={connectedIntegrations.whatsapp}
            isLoading={loadingStates.whatsapp}
            onClick={handleConnectWhatsApp}
          />
          
          <div className="mt-4 pl-0 md:pl-14 space-y-2">
            <Label htmlFor="whatsappNumber" className="text-sm font-medium">
              WhatsApp Business Number
            </Label>
            <Input
              id="whatsappNumber"
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={formData.whatsappNumber}
              onChange={(e) => handleInputChange("whatsappNumber", e.target.value)}
              onBlur={() => handlePhoneBlur("whatsappNumber")}
              disabled={connectedIntegrations.whatsapp}
              className={`${errors.whatsappNumber ? "border-red-500" : ""} ${connectedIntegrations.whatsapp ? "bg-gray-100 dark:bg-gray-800" : ""}`}
            />
            {errors.whatsappNumber ? (
              <p className="text-xs text-red-500">{errors.whatsappNumber}</p>
            ) : (
              <p className="text-xs text-gray-500">
                Enter your US WhatsApp Business number
              </p>
            )}
          </div>
        </div>
      </div>

      <Button 
        onClick={handleNext}
        className="w-full bg-[#008CFF] dark:bg-[#008CFF] hover:bg-[#0077DD] hover:dark:bg-[#0077DD] text-white" 
        size="lg"
      >
        Next
      </Button>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
        Already have an account?{" "}
        <a href="/login" className="text-blue-600 hover:underline">
          Sign In
        </a>
      </p>
    </div>
  );
};

export default Integrations;
