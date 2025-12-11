"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { verifyEmail } from "@/app/actions/user";
import Card from "@/components/Common/Dashboard/Card";
import FormButton from "@/components/Common/Dashboard/FormButton";
import Loader from "@/components/Common/Loader";
import toast from "react-hot-toast";

const EmailVerification = () => {
  const { data: session, update } = useSession();
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!verificationCode || verificationCode.length !== 6) {
      toast.error("Please enter a valid 6-digit verification code");
      return;
    }

    setIsVerifying(true);

    try {
      const result = await verifyEmail(verificationCode);

      if (result.success) {
        toast.success("Email verified successfully!");

        // Update session
        await update({
          ...session,
          user: {
            ...session?.user,
            status: "active",
          },
        });

        // Reload page to update UI
        window.location.reload();
      } else {
        toast.error(result.error || "Invalid verification code");
      }
    } catch (error) {
      console.error("Error verifying email:", error);
      toast.error("An error occurred during verification");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSendCode = async () => {
    if (!session?.user?.email) {
      toast.error("Email not found");
      return;
    }

    setIsSending(true);

    try {
      // Call the send-verification-otp route using fetch
      const response = await fetch("/api/send-verification-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for session
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(data.message || "Verification code sent! Please check your inbox.");
      } else {
        toast.error(data.message || "Failed to send verification code");
      }
    } catch (error: any) {
      console.error("Error sending verification code:", error);
      toast.error("An error occurred while sending verification code");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className='w-full max-w-[525px]'>
      <Card>
        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 rounded">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <h4 className="font-satoshi text-base font-semibold text-yellow-800 dark:text-yellow-200">
                Email Verification Required
              </h4>
              <p className="font-satoshi text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                Please verify your email address to access all features. Click "Send Code" to receive a verification code.
              </p>
            </div>
          </div>
        </div>

        <h3 className='mb-9 font-satoshi text-custom-2xl font-bold tracking-[-.5px] text-dark dark:text-white'>
          Verify Your Email
        </h3>

        <form onSubmit={handleVerify} className='space-y-5.5'>
          {/* Email Display */}
          <div>
            <label className='mb-3 block font-satoshi text-base font-medium text-dark dark:text-white'>
              Email Address
            </label>
            <div className='w-full rounded-[10px] border border-stroke bg-gray-2 px-5.5 py-3.5 font-satoshi text-base font-medium text-dark-5 dark:border-stroke-dark dark:bg-white/5 dark:text-dark-6'>
              {session?.user?.email || "Not available"}
            </div>
          </div>

          {/* Verification Code Input */}
          <div>
            <label className='mb-3 block font-satoshi text-base font-medium text-dark dark:text-white'>
              Verification Code
            </label>
            <input
              type="text"
              name="verificationCode"
              value={verificationCode}
              onChange={(e) => {
                // Only allow numbers and limit to 6 digits
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                setVerificationCode(value);
              }}
              placeholder="Enter 6-digit code"
              maxLength={6}
              className='w-full rounded-[10px] border border-stroke bg-gray-2 px-5.5 py-3.5 font-satoshi text-base font-medium text-dark outline-none transition placeholder:text-dark-5 focus:border-primary disabled:cursor-not-allowed disabled:bg-gray-2 disabled:text-dark-5 dark:border-stroke-dark dark:bg-white/5 dark:text-white dark:placeholder:text-dark-6 dark:focus:border-primary'
            />
            
            {/* Send Verification Code Link */}
            <div className="mt-3 flex items-center justify-between">
              <p className="font-satoshi text-sm text-dark-5 dark:text-dark-6">
                Click "Send Code" to receive your verification code
              </p>
              <button
                type="button"
                onClick={handleSendCode}
                disabled={isSending}
                className="font-satoshi text-sm font-medium text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ml-2"
              >
                {isSending ? "Sending..." : "Send Code"}
              </button>
            </div>
          </div>

          {/* Info Box */}
          <div className="rounded-[10px] bg-primary/10 p-5 dark:bg-primary/20">
            <h4 className="mb-3 font-satoshi text-base font-semibold text-dark dark:text-white">
              Didn't receive the code?
            </h4>
            <ul className="list-disc list-inside space-y-2 font-satoshi text-sm text-dark-5 dark:text-dark-6">
              <li>Check your spam or junk folder</li>
              <li>Make sure the email address is correct</li>
              <li>Wait a few minutes for the email to arrive</li>
              <li>Click "Send Code" to request a new code (code expires in 15 minutes)</li>
            </ul>
          </div>

          {/* Verify Button */}
          <FormButton disabled={!verificationCode || verificationCode.length !== 6 || isVerifying}>
            {isVerifying ? (
              <>
                Verifying <Loader style='border-white' />
              </>
            ) : (
              "Verify Email"
            )}
          </FormButton>
        </form>
      </Card>
    </div>
  );
};

export default EmailVerification;
