"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import { postSignUp, postSignUpCreateUser } from "./actions";
import { dispatchNotification } from "../../../api";
import { ICode } from "./types";
import { cn } from "@/lib/utils";
import ThemeToggler from "@/components/Common/Dashboard/Header/ThemeToggler";
import { useTheme } from "next-themes";

const codeInitialState = {
  "0": "",
  "1": "",
  "2": "",
  "3": "",
  "4": "",
  "5": "",
};

const CreateAccount = ({ setStep, email, setEmail }: { setStep: (value: number) => void; email: string; setEmail: (value: string) => void }) => {
  const [code, setCode] = useState<ICode>(codeInitialState);
  const [codeSent, setCodeSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [serverCode, setServerCode] = useState();

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

  const { theme } = useTheme();

  const confirmEmail = async () => {
    if (code && Object.values(code).join("") === String(serverCode)) {
      const created = await postSignUpCreateUser({ email, password });
      if (created) {
        setEmailVerified(true);
      }
    } else {
      dispatchNotification({ message: "Code did not match", type: "ERROR" });
    }
  };

  const formatAndSetCode = ({ idx, val }: { idx: number; val: string }) => {
    const codeCopy: ICode = { ...code };
    codeCopy[`${idx}` as keyof ICode] = val;
    setCode(codeCopy);
  };

  // Email Verified Success Screen
  if (emailVerified) {
    return (
      <div className="flex h-screen w-full overflow-hidden">
        {/* Left Side - Car Image (No Theme Applied) */}
        <div className="hidden h-full w-1/2 overflow-hidden lg:block bg-cover bg-center" style={{
          backgroundImage: "url(/images/signin/car.png)",
          mixBlendMode: "multiply"
        }}>
        </div>

        {/* Right Side - Success Message */}
        <div className={cn(
          "flex w-full flex-col justify-between px-12 py-16 lg:w-1/2",
          theme === "dark" ? "bg-[#191919]" : "bg-white"
        )}>
          {/* Header - Logo & Theme */}
          <div className="flex w-full justify-between items-center mb-4">
            <img
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
              alt="Logo"
              className="h-[30px]"
            />
            <ThemeToggler />
          </div>

          {/* Main Content - Centered */}
          <div className="flex flex-col items-center justify-center gap-16 flex-1">
            {/* Title and Description */}
            <div className="flex flex-col items-center gap-8 text-center max-w-[496px]">
              <div className="flex flex-col items-center gap-2">
                <h1 className={cn(
                  "font-satoshi text-[35px] font-bold leading-[45px] tracking-[-0.5px]",
                  theme === "dark" ? "text-white" : "text-[#424242]"
                )}>
                  Email Verified
                </h1>
                <p className={cn(
                  "font-satoshi text-base leading-6 tracking-[-0.2px]",
                  theme === "dark" ? "text-[#B1B1B1]" : "text-[#696D8C]"
                )}>
                  Your Email has been verified successfully, please click the button below to
                  access your dashboard
                </p>
              </div>

              {/* Proceed Button */}
              <Button
                onClick={() => setStep(2)}
                className="h-12 w-full max-w-[496px] rounded-[30px] bg-[#008CFF] px-7 font-satoshi text-base font-medium leading-6 tracking-[-0.2px] text-white hover:bg-[#0077d9]"
                size="lg"
              >
                Proceed
              </Button>
            </div>
          </div>

          {/* Footer */}
          <p className={cn(
            "text-center font-satoshi text-sm font-normal leading-5 tracking-[-0.1px]",
            theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]"
          )}>
            Copyright © 2024 OutTheDoor- All Rights Reserved
          </p>
        </div>
      </div>
    );
  }

  // Email Confirmation Code Entry Screen
  if (codeSent) {
    return (
      <div className="flex h-screen w-full overflow-hidden">
        {/* Left Side - Car Image (No Theme Applied) */}
        <div className="hidden h-full w-1/2 overflow-hidden lg:block bg-cover bg-center" style={{
          backgroundImage: "url(/images/signin/car.png)",
          mixBlendMode: "multiply"
        }}>
        </div>

        {/* Right Side - Form (Theme Applied) */}
        <div className={cn(
          "flex w-full flex-col justify-between px-12 py-16 lg:w-1/2",
          theme === "dark" ? "bg-[#191919]" : "bg-white"
        )}>
          {/* Header - Logo & Theme */}
          <div className="flex w-full justify-between items-center mb-4">
            <img
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
              alt="Logo"
              className="h-[30px]"
            />
            <ThemeToggler />
          </div>

          {/* Main Content - Centered */}
          <div className="flex flex-col items-center justify-center gap-16 flex-1">
            {/* Title and Description */}
            <div className="flex flex-col items-center gap-2 text-center max-w-[496px]">
              <h1 className={cn(
                "font-satoshi text-[35px] font-bold leading-[45px] tracking-[-0.5px]",
                theme === "dark" ? "text-white" : "text-[#424242]"
              )}>
                Confirm Your Email
              </h1>
              <p className={cn(
                "font-satoshi text-base leading-6 tracking-[-0.2px]",
                theme === "dark" ? "text-[#B1B1B1]" : "text-[#696D8C]"
              )}>
                We need to verify that this email address is actually yours. Enter
                the 6-digits confirmation code sent to your email address
              </p>
            </div>

            {/* Code Inputs Container */}
            <div className="flex flex-col items-center gap-12 w-full max-w-[496px]">
              {/* Code Input Boxes */}
              <div className="flex justify-center gap-2.5 w-full">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <Input
                    key={idx}
                    className={cn(
                      "h-[74px] w-[74px] rounded-[10px] text-center text-xl font-bold",
                      "border-2 transition-all",
                      theme === "dark"
                        ? cn(
                          code[`${idx}` as keyof ICode]
                            ? "bg-[#424242] border-[#008CFF] text-white"
                            : "bg-[#424242] border-[#737373] text-white",
                          "placeholder:text-[#737373] focus:outline-none focus:ring-0 focus:border-[#008CFF]"
                        )
                        : cn(
                          code[`${idx}` as keyof ICode]
                            ? "bg-white border-[#008CFF] text-[#424242]"
                            : "bg-[#F9FAFB] border-[#E2E2E2] text-[#424242]",
                          "placeholder:text-[#B1B1B1] focus:outline-none focus:ring-2 focus:ring-[#008CFF]"
                        )
                    )}
                    maxLength={1}
                    type="text"
                    inputMode="numeric"
                    value={code[`${idx}` as keyof ICode]}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, "");
                      if (value.length <= 1) {
                        formatAndSetCode({
                          idx,
                          val: value,
                        });
                        // Auto-focus next input
                        if (value.length === 1 && idx < 5) {
                          const nextInput = document.querySelector(
                            `input[data-code-index="${idx + 1}"]`
                          ) as HTMLInputElement;
                          nextInput?.focus();
                        }
                      }
                    }}
                    onKeyDown={(e) => {
                      // Backspace - focus previous
                      if (e.key === "Backspace" && !code[`${idx}` as keyof ICode] && idx > 0) {
                        const prevInput = document.querySelector(
                          `input[data-code-index="${idx - 1}"]`
                        ) as HTMLInputElement;
                        prevInput?.focus();
                      }
                    }}
                    onPaste={(e) => {
                      if (idx === 0) {
                        e.preventDefault();
                        const codePaste: ICode = { ...codeInitialState };
                        const pastedData = e.clipboardData
                          .getData("Text")
                          .replace(/[^0-9]/g, "")
                          .split("")
                          .slice(0, 6);

                        pastedData.forEach((n: string, i: number) => {
                          codePaste[`${i}` as keyof ICode] = n;
                        });
                        setCode(codePaste);
                      }
                    }}
                    data-code-index={idx}
                  />
                ))}
              </div>

              {/* Submit Button */}
              <Button
                onClick={confirmEmail}
                disabled={Object.values(code).some(v => v === "")}
                className="h-12 w-full rounded-[30px] bg-[#008CFF] px-7 font-satoshi text-base font-medium leading-6 tracking-[-0.2px] text-white hover:bg-[#0077d9] disabled:opacity-50"
                size="lg"
              >
                Submit
              </Button>

              {/* Resend Code Link */}
              <p className={cn(
                "font-outfit text-sm font-medium leading-[19px]",
                theme === "dark" ? "text-white" : "text-[#424242]"
              )}>
                Didn't receive code?{" "}
                <button
                  onClick={() => setCodeSent(false)}
                  className="text-[#008CFF] hover:underline"
                >
                  Resend Code
                </button>
              </p>
            </div>
          </div>

          {/* Footer */}
          <p className={cn(
            "text-center font-satoshi text-sm font-normal leading-5 tracking-[-0.1px]",
            theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]"
          )}>
            Copyright © 2024 OutTheDoor- All Rights Reserved
          </p>
        </div>
      </div>
    );
  }

  // Initial Sign Up Form
  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Left Side - Car Image (No Theme Applied) */}
      <div className="hidden h-full w-1/2 overflow-hidden lg:block">
        <img
          src="/images/signin/car.png"
          alt="Car"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Right Side - Form (Theme Applied) */}
      <div className={cn(
        "flex w-full flex-col justify-between px-12 py-16 lg:w-1/2",
        theme === "dark" ? "bg-card" : "bg-white"
      )}>
        {/* Header - Logo & Theme */}
        <div className="flex justify-between">
          <img
            src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
            alt="Logo"
          />
          <ThemeToggler />
        </div>

        {/* Main Content - Centered */}
        <div className="flex flex-col items-center justify-center gap-16">
          {/* Title and Description */}
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className={cn(
              "font-satoshi text-[35px] font-bold leading-[45px] tracking-[-0.5px]",
              theme === "dark" ? "text-white" : "text-[#424242]"
            )}>
              Sign Up
            </h1>
            <p className={cn(
              "font-satoshi text-base leading-6 tracking-[-0.2px]",
              theme === "dark" ? "text-[#B1B1B1]" : "text-[#696D8C]"
            )}>
              Please enter your email address and create password to Sign Up
            </p>
          </div>

          {/* Form */}
          <form className="w-full max-w-[496px] space-y-12">
            {/* Input Fields */}
            <div className="space-y-4">
              {/* Email Input */}
              <div className="space-y-2.5">
                <Label className={cn(
                  "font-satoshi text-base font-medium leading-6 tracking-[-0.2px]",
                  theme === "dark" ? "text-white" : "text-[#424242]"
                )}>
                  Email
                </Label>
                <Input
                  type="email"
                  placeholder="Enter Your Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(
                    "h-[46px] rounded-lg border px-5.5 py-3 font-satoshi text-base tracking-[-0.16px] placeholder:text-[#B1B1B1] focus:outline-none focus:ring-2 focus:ring-[#008CFF]",
                    theme === "dark"
                      ? "border-slate-700 bg-slate-800 text-white"
                      : "border-[#E2E2E2] bg-[#F9FAFB] text-[#424242]"
                  )}
                />
              </div>

              {/* Password Input */}
              <div className="space-y-2.5">
                <Label className={cn(
                  "font-satoshi text-base font-medium leading-6 tracking-[-0.2px]",
                  theme === "dark" ? "text-white" : "text-[#424242]"
                )}>
                  Password
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(
                      "h-[46px] w-full rounded-lg border px-5.5 py-3 pr-12 font-satoshi text-base tracking-[-0.16px] placeholder:text-[#B1B1B1] focus:outline-none focus:ring-2 focus:ring-[#008CFF]",
                      theme === "dark"
                        ? "border-slate-700 bg-slate-800 text-white"
                        : "border-[#E2E2E2] bg-[#F9FAFB] text-[#424242]"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B1B1B1]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Password Confirmation Input */}
              <div className="space-y-2.5">
                <Label className={cn(
                  "font-satoshi text-base font-medium leading-6 tracking-[-0.2px]",
                  theme === "dark" ? "text-white" : "text-[#424242]"
                )}>
                  Password Confirmation
                </Label>
                <div className="relative">
                  <Input
                    type={showPasswordConfirmation ? "text" : "password"}
                    placeholder="Re-Enter Password"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    className={cn(
                      "h-[46px] w-full rounded-lg border px-5.5 py-3 pr-12 font-satoshi text-base tracking-[-0.16px] placeholder:text-[#B1B1B1] focus:outline-none focus:ring-2 focus:ring-[#008CFF]",
                      theme === "dark"
                        ? "border-slate-700 bg-slate-800 text-white"
                        : "border-[#E2E2E2] bg-[#F9FAFB] text-[#424242]"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B1B1B1]"
                  >
                    {showPasswordConfirmation ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  className={cn(
                    "h-3.5 w-3.5 rounded border accent-[#008CFF]",
                    theme === "dark"
                      ? "border-slate-600 bg-slate-800"
                      : "border-[#E2E2E2]"
                  )}
                />
                <label
                  htmlFor="remember"
                  className={cn(
                    "font-satoshi text-sm font-bold leading-5",
                    theme === "dark" ? "text-white" : "text-[#424242]"
                  )}
                >
                  Remember me
                </label>
              </div>
            </div>

            {/* Sign Up Button */}
            <Button
              type="button"
              disabled={
                !email ||
                !password ||
                !passwordConfirmation ||
                password !== passwordConfirmation
              }
              onClick={() => {
                const data = postSignUp({ email, password });
                data.then((res) => {
                  if (res.code) {
                    setServerCode(res.code);
                    setCodeSent(true);
                    dispatchNotification({ message: "Email sent", type: "SUCCESS" });
                  }
                });
              }}
              className="h-12 w-full rounded-[30px] bg-[#008CFF] px-7 font-satoshi text-base font-medium leading-6 tracking-[-0.2px] text-white hover:bg-[#0077d9] disabled:opacity-50"
              size="lg"
            >
              Sign Up
            </Button>

            {/* Sign In Link */}
            <p className={cn(
              "font-outfit text-sm font-medium leading-[19px]",
              theme === "dark" ? "text-white" : "text-[#424242]"
            )}>
              Already have an account?{" "}
              <a href="/login" className="text-[#008CFF] hover:underline">
                Sign in
              </a>
            </p>
          </form>
        </div>

        {/* Footer */}
        <p className={cn(
          "text-center font-satoshi text-sm font-normal leading-5 tracking-[-0.1px]",
          theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]"
        )}>
          Copyright © 2024 OutTheDoor- All Rights Reserved
        </p>
      </div>
    </div>
  );
};

export default CreateAccount;
