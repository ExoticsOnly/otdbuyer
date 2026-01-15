"use client";
import { useState, useEffect } from "react";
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

  const [verificationState, setVerificationState] = useState({
    text: { verified: false, showOtpInput: false, otp: "" },
    whatsapp: { verified: false, showOtpInput: false, otp: "" },
  });

  const [loadingStates, setLoadingStates] = useState({
    text: false,
    facebook: false,
    whatsapp: false,
    textOtp: false,
    whatsappOtp: false,
  });

  const [errors, setErrors] = useState({
    textNumber: "",
    facebookPageId: "",
    whatsappNumber: "",
    textOtp: "",
    whatsappOtp: "",
  });

  const [otpTimers, setOtpTimers] = useState({
    text: 0,
    whatsapp: 0,
  });

  const [isInitialized, setIsInitialized] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    const savedFormData = localStorage.getItem('integrationsFormData');
    const savedConnectedIntegrations = localStorage.getItem('connectedIntegrations');
    const savedVerificationState = localStorage.getItem('verificationState');

    if (savedFormData) {
      try {
        const parsed = JSON.parse(savedFormData);
        setFormData(parsed);
        console.log('Loaded integrations form data from localStorage:', parsed);
      } catch (error) {
        console.error('Error parsing saved integrations form data:', error);
        localStorage.removeItem('integrationsFormData');
      }
    }

    if (savedConnectedIntegrations) {
      try {
        const parsed = JSON.parse(savedConnectedIntegrations);
        setConnectedIntegrations(parsed);
        console.log('Loaded connected integrations from localStorage:', parsed);
      } catch (error) {
        console.error('Error parsing saved connected integrations:', error);
        localStorage.removeItem('connectedIntegrations');
      }
    }

    if (savedVerificationState) {
      try {
        const parsed = JSON.parse(savedVerificationState);
        setVerificationState(parsed);
        console.log('Loaded verification state from localStorage:', parsed);
      } catch (error) {
        console.error('Error parsing saved verification state:', error);
        localStorage.removeItem('verificationState');
      }
    }

    setIsInitialized(true);
  }, []);

  // Save form data to localStorage whenever it changes
  useEffect(() => {
    if (!isInitialized) return;

    localStorage.setItem('integrationsFormData', JSON.stringify(formData));
  }, [formData, isInitialized]);

  // Save connected integrations to localStorage whenever it changes
  useEffect(() => {
    if (!isInitialized) return;

    localStorage.setItem('connectedIntegrations', JSON.stringify(connectedIntegrations));
  }, [connectedIntegrations, isInitialized]);

  // Save verification state to localStorage whenever it changes
  useEffect(() => {
    if (!isInitialized) return;

    // Don't save OTP values for security, but save verified status
    const stateToSave = {
      text: { 
        verified: verificationState.text.verified, 
        showOtpInput: verificationState.text.showOtpInput,
        otp: "" // Never persist OTP
      },
      whatsapp: { 
        verified: verificationState.whatsapp.verified, 
        showOtpInput: verificationState.whatsapp.showOtpInput,
        otp: "" // Never persist OTP
      },
    };

    localStorage.setItem('verificationState', JSON.stringify(stateToSave));
  }, [verificationState, isInitialized]);

  // Countdown timer for OTP resend
  useEffect(() => {
    const interval = setInterval(() => {
      setOtpTimers(prev => ({
        text: prev.text > 0 ? prev.text - 1 : 0,
        whatsapp: prev.whatsapp > 0 ? prev.whatsapp - 1 : 0,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Detect country from phone number
  const detectCountry = (phone: string): 'US' | 'IN' | null => {
    const cleaned = phone.replace(/[\s()-]/g, '');

    if (cleaned.startsWith('+1') || (cleaned.startsWith('1') && cleaned.length === 11)) return 'US';
    if (cleaned.startsWith('+91') || (cleaned.startsWith('91') && cleaned.length === 12)) return 'IN';

    // Detect by first digit for numbers without country code
    if (cleaned.length === 10) {
      if (/^[2-9]/.test(cleaned)) return 'US';
      if (/^[6-9]/.test(cleaned)) return 'IN';
    }

    return null;
  };

  // Validate phone number (US or India)
  const validatePhoneNumber = (phone: string): boolean => {
    const cleaned = phone.replace(/[\s()-]/g, '');

    // US: +1 XXXXXXXXXX or 1XXXXXXXXXX or XXXXXXXXXX (10 digits starting with 2-9)
    const usRegex = /^(\+?1)?[2-9]\d{9}$/;

    // India: +91 XXXXXXXXXX or 91XXXXXXXXXX or XXXXXXXXXX (10 digits starting with 6-9)
    const inRegex = /^(\+?91)?[6-9]\d{9}$/;

    return usRegex.test(cleaned) || inRegex.test(cleaned);
  };

  const validateFacebookPageId = (pageId: string): boolean => {
    const pageIdRegex = /^\d{12,15}$/;
    return pageIdRegex.test(pageId.trim());
  };

  // Format phone number based on country
  const formatPhoneNumber = (phone: string): string => {
    const cleaned = phone.replace(/[\s()-]/g, '');
    const country = detectCountry(cleaned);

    if (!country) return phone;

    if (country === 'US') {
      // Extract digits
      let digits = cleaned.replace(/\D/g, '');

      // Remove leading 1 if present
      if (digits.length === 11 && digits[0] === '1') {
        digits = digits.slice(1);
      }

      if (digits.length === 10) {
        return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      }
    } else if (country === 'IN') {
      // Extract digits
      let digits = cleaned.replace(/\D/g, '');

      // Remove leading 91 if present
      if (digits.length === 12 && digits.startsWith('91')) {
        digits = digits.slice(2);
      }

      if (digits.length === 10) {
        return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
      }
    }

    return phone;
  };

  const normalizePhoneNumber = (phone: string): string => {
    return phone.replace(/[\s()-]/g, '');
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

  const handleOtpChange = (field: "text" | "whatsapp", value: string) => {
    // Only allow digits, max 6 characters
    const sanitized = value.replace(/\D/g, '').slice(0, 6);

    setVerificationState(prev => ({
      ...prev,
      [field]: { ...prev[field], otp: sanitized }
    }));

    if (errors[`${field}Otp` as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [`${field}Otp`]: ""
      }));
    }
  };

  const handlePhoneBlur = (field: "textNumber" | "whatsappNumber") => {
    const value = formData[field].trim();

    if (value && !validatePhoneNumber(value)) {
      setErrors(prev => ({
        ...prev,
        [field]: "Please enter a valid US phone number"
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

  // Send OTP
  const sendOTP = async (type: "text" | "whatsapp") => {
    const phoneNumber = type === "text" ? formData.textNumber : formData.whatsappNumber;

    if (!phoneNumber.trim()) {
      toast.error("Please enter a phone number");
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      toast.error("Please enter a valid phone number");
      return;
    }

    setLoadingStates(prev => ({ ...prev, [`${type}Otp`]: true }));

    try {
      const response = await fetch('/api/otp/mobile/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber, type }),
      });

      const data = await response.json();

      if (response.ok) {
        setVerificationState(prev => ({
          ...prev,
          [type]: { ...prev[type], showOtpInput: true, otp: "" }
        }));
        setOtpTimers(prev => ({ ...prev, [type]: 60 })); // 60 second cooldown
        toast.success("Verification code sent to your phone");
      } else {
        toast.error(data.error || "Failed to send verification code");
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      toast.error("Failed to send verification code");
    } finally {
      setLoadingStates(prev => ({ ...prev, [`${type}Otp`]: false }));
    }
  };

  // Extracted connection logic for text
  const connectTextMessaging = async () => {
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

  // Extracted connection logic for WhatsApp
  const connectWhatsAppMessaging = async () => {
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

  // Verify OTP
  const verifyOTP = async (type: "text" | "whatsapp") => {
    const phoneNumber = type === "text" ? formData.textNumber : formData.whatsappNumber;
    const otp = verificationState[type].otp;

    if (!otp || otp.length !== 6) {
      setErrors(prev => ({ ...prev, [`${type}Otp`]: "Please enter a 6-digit code" }));
      return;
    }

    setLoadingStates(prev => ({ ...prev, [`${type}Otp`]: true }));

    try {
      const response = await fetch('/api/otp/mobile/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber, code: otp }),
      });

      const data = await response.json();

      if (response.ok) {
        setVerificationState(prev => ({
          ...prev,
          [type]: { verified: true, showOtpInput: false, otp: "" }
        }));
        toast.success("Phone number verified successfully!");

        // Auto-connect after verification - directly call connection logic
        if (type === "text") {
          await connectTextMessaging();
        } else {
          await connectWhatsAppMessaging();
        }
      } else {
        setErrors(prev => ({ ...prev, [`${type}Otp`]: data.error }));
        toast.error(data.error || "Invalid verification code");
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast.error("Failed to verify code");
    } finally {
      setLoadingStates(prev => ({ ...prev, [`${type}Otp`]: false }));
    }
  };

  // Handle text messaging connection
  const handleConnectText = async () => {
    if (!formData.textNumber.trim()) {
      setErrors(prev => ({ ...prev, textNumber: "Text number is required" }));
      toast.error("Please enter a text number");
      return;
    }

    if (!validatePhoneNumber(formData.textNumber)) {
      setErrors(prev => ({ ...prev, textNumber: "Please enter a valid phone number" }));
      toast.error("Please enter a valid phone number");
      return;
    }

    // Check if verified
    if (!verificationState.text.verified) {
      await sendOTP("text");
      return;
    }

    await connectTextMessaging();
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

    if (!validatePhoneNumber(formData.whatsappNumber)) {
      setErrors(prev => ({ ...prev, whatsappNumber: "Please enter a valid phone number" }));
      toast.error("Please enter a valid phone number");
      return;
    }

    // Check if WhatsApp number matches verified text number
    const normalizedWhatsApp = normalizePhoneNumber(formData.whatsappNumber);
    const normalizedText = normalizePhoneNumber(formData.textNumber);

    if (normalizedWhatsApp === normalizedText && verificationState.text.verified) {
      // Skip verification - use text verification
      setVerificationState(prev => ({
        ...prev,
        whatsapp: { verified: true, showOtpInput: false, otp: "" }
      }));
      toast.success("Using verified text number for WhatsApp");
      // Directly connect since number is already verified
      await connectWhatsAppMessaging();
      return;
    } else if (!verificationState.whatsapp.verified) {
      // Need to verify WhatsApp number
      await sendOTP("whatsapp");
      return;
    }

    await connectWhatsAppMessaging();
  };

  const handleNext = () => {
    // Don't clear data yet - keep it until entire process is complete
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

          <div className="mt-4 pl-0 md:pl-14 space-y-3">
            <div className="space-y-2">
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
                  Enter your US text messaging number
                </p>
              )}
            </div>

            {/* OTP Input for Text */}
            {verificationState.text.showOtpInput && !verificationState.text.verified && (
              <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <Label htmlFor="textOtp" className="text-sm font-medium">
                  Enter Verification Code
                </Label>
                <div className="flex gap-2 items-start">
                  <Input
                    id="textOtp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="000000"
                    maxLength={6}
                    value={verificationState.text.otp}
                    onChange={(e) => handleOtpChange("text", e.target.value)}
                    className={`${errors.textOtp ? "border-red-500" : ""} font-mono text-lg tracking-widest text-center max-w-[160px]`}
                  />
                  <Button
                    onClick={() => verifyOTP("text")}
                    disabled={loadingStates.textOtp || verificationState.text.otp.length !== 6}
                    className="whitespace-nowrap"
                  >
                    {loadingStates.textOtp ? "Verifying..." : "Verify"}
                  </Button>
                </div>
                {errors.textOtp && (
                  <p className="text-xs text-red-500">{errors.textOtp}</p>
                )}
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span>Code sent to {formData.textNumber}</span>
                  <span>•</span>
                  {otpTimers.text > 0 ? (
                    <span>Resend in {otpTimers.text}s</span>
                  ) : (
                    <button
                      onClick={() => sendOTP("text")}
                      className="text-blue-600 hover:underline"
                      disabled={loadingStates.textOtp}
                    >
                      Resend Code
                    </button>
                  )}
                </div>
              </div>
            )}

            {verificationState.text.verified && !connectedIntegrations.text && (
              <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Number verified
              </div>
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
                Find your Page ID: Facebook Page → About → Page Transparency → Page ID (12-15 digits)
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

          <div className="mt-4 pl-0 md:pl-14 space-y-3">
            <div className="space-y-2">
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
                  Enter your US or Indian WhatsApp Business number
                </p>
              )}
            </div>

            {/* OTP Input for WhatsApp */}
            {verificationState.whatsapp.showOtpInput && !verificationState.whatsapp.verified && (
              <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <Label htmlFor="whatsappOtp" className="text-sm font-medium">
                  Enter Verification Code
                </Label>
                <div className="flex gap-2 items-start">
                  <Input
                    id="whatsappOtp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="000000"
                    maxLength={6}
                    value={verificationState.whatsapp.otp}
                    onChange={(e) => handleOtpChange("whatsapp", e.target.value)}
                    className={`${errors.whatsappOtp ? "border-red-500" : ""} font-mono text-lg tracking-widest text-center max-w-[160px]`}
                  />
                  <Button
                    onClick={() => verifyOTP("whatsapp")}
                    disabled={loadingStates.whatsappOtp || verificationState.whatsapp.otp.length !== 6}
                    className="whitespace-nowrap"
                  >
                    {loadingStates.whatsappOtp ? "Verifying..." : "Verify"}
                  </Button>
                </div>
                {errors.whatsappOtp && (
                  <p className="text-xs text-red-500">{errors.whatsappOtp}</p>
                )}
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span>Code sent to {formData.whatsappNumber}</span>
                  <span>•</span>
                  {otpTimers.whatsapp > 0 ? (
                    <span>Resend in {otpTimers.whatsapp}s</span>
                  ) : (
                    <button
                      onClick={() => sendOTP("whatsapp")}
                      className="text-blue-600 hover:underline"
                      disabled={loadingStates.whatsappOtp}
                    >
                      Resend Code
                    </button>
                  )}
                </div>
              </div>
            )}

            {verificationState.whatsapp.verified && !connectedIntegrations.whatsapp && (
              <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Number verified
              </div>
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
