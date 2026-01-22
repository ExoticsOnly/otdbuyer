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
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import GoogleSigninButton from "@/components/Auth/GoogleSigninButton";
import Link from 'next/link';



const codeInitialState = {
  "0": "",
  "1": "",
  "2": "",
  "3": "",
  "4": "",
  "5": "",
};


const CreateAccount = ({
  setStep,
  password,
  setPassword,
  firstName,
  setFirstName,
  lastName,
  setLastName
}: {
  setStep: (value: number) => void;
  password: string;
  setPassword: (value: string) => void;
  firstName: string;
  setFirstName: (value: string) => void;
  lastName: string;
  setLastName: (value: string) => void;
}) => {
  const [code, setCode] = useState<ICode>(codeInitialState);
  const [codeSent, setCodeSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [serverCode, setServerCode] = useState();
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  const [email, setEmail] = useState("");

  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

  const { theme } = useTheme();
  const router = useRouter();

  const confirmEmail = async () => {
    if (code && Object.values(code).join("") === String(serverCode)) {
      setIsCreatingUser(true);

      try {
        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        const created = await postSignUpCreateUser({
          email,
          password,
          name: fullName
        });

        console.log("IsCreated:", created);
        if (created) {
          const result = await signIn("credentials", {
            email,
            password,
            redirect: false,
          });

          if (result?.error) {
            dispatchNotification({
              message: "Account created but login failed. Please sign in manually.",
              type: "ERROR"
            });
            setEmailVerified(true);
          } else if (result?.ok) {
            dispatchNotification({
              message: "Account created successfully!",
              type: "SUCCESS"
            });

            router.push("/");
          }
        } else {
          dispatchNotification({
            message: "Failed to create account. Please try again.",
            type: "ERROR"
          });
        }
      } catch (error) {
        console.error("Account creation error:", error);
        dispatchNotification({
          message: "An error occurred during account creation.",
          type: "ERROR"
        });
      } finally {
        setIsCreatingUser(false);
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
      <div className="flex min-h-screen w-full bg-white dark:bg-background">
        {/* Left Side - Car Image */}
        <div className="hidden h-screen w-1/2 overflow-hidden lg:block lg:fixed lg:left-0 lg:top-0 bg-cover bg-center" style={{
          backgroundImage: "url(/images/signin/car.png)",
          mixBlendMode: "multiply"
        }}>
        </div>

        {/* Right Side - Success Message */}
        <div className="flex w-full flex-col justify-between bg-white dark:bg-background px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 lg:w-1/2 lg:ml-auto min-h-screen">
          {/* Header - Logo & Theme */}
          <div className="flex w-full justify-between items-center mb-3">
            <img
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
              alt="Logo"
              className="h-[22px] sm:h-[26px]"
            />
            <ThemeToggler />
          </div>

          {/* Main Content - Centered */}
          <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 md:gap-10 flex-1">
            {/* Title and Description */}
            <div className="flex flex-col items-center gap-4 sm:gap-6 text-center max-w-[440px] px-4">
              <div className="flex flex-col items-center gap-1.5">
                <h1 className="font-satoshi text-2xl sm:text-[28px] font-bold leading-tight sm:leading-[36px] tracking-[-0.5px] text-black dark:text-foreground">
                  Account Created Successfully
                </h1>
                <p className="font-satoshi text-sm leading-5 tracking-[-0.2px] text-gray-600 dark:text-muted-foreground">
                  Your account has been created. Please click the button below to sign in.
                </p>
              </div>

              {/* Sign In Button */}
              <Button
                onClick={() => router.push("/auth/signin")}
                className="h-11 w-full max-w-[440px] rounded-[30px] bg-[#008CFF] px-6 font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-white hover:bg-[#0077d9]"
                size="lg"
              >
                Go to Sign In
              </Button>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center font-satoshi text-xs font-normal leading-4 tracking-[-0.1px] text-gray-600 dark:text-muted-foreground">
            Copyright © 2026 OutTheDoor- All Rights Reserved
          </p>
        </div>
      </div>
    );
  }

  // Email Confirmation Code Entry Screen
  if (codeSent) {
    return (
      <div className="flex min-h-screen w-full bg-white dark:bg-background">
        {/* Left Side - Car Image */}
        <div className="hidden h-screen w-1/2 overflow-hidden lg:block lg:fixed lg:left-0 lg:top-0">
          <img
            src="/images/signin/car.png"
            alt="Car"
            className="h-full w-full object-cover"
          />
        </div>
        {/* </div> */}

        {/* Right Side - Form */}
        <div className="flex w-full flex-col justify-between bg-white dark:bg-background px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 lg:w-1/2 lg:ml-auto min-h-screen">
          {/* Header - Logo & Theme */}
          <div className="flex w-full justify-between items-center mb-3">
            <img
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
              alt="Logo"
              className="h-[22px] sm:h-[26px]"
            />
            <ThemeToggler />
          </div>

          {/* Main Content - Centered */}
          <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 md:gap-10 flex-1 px-4">
            {/* Title and Description */}
            <div className="flex flex-col items-center gap-1.5 text-center max-w-[440px] w-full">
              <h1 className="font-satoshi text-2xl sm:text-[28px] font-bold leading-tight sm:leading-[36px] tracking-[-0.5px] text-black dark:text-foreground">
                Confirm Your Email
              </h1>
              <p className="font-satoshi text-sm leading-5 tracking-[-0.2px] text-gray-600 dark:text-muted-foreground">
                We need to verify that this email address is actually yours. Enter
                the 6-digits confirmation code sent to your email address
              </p>
            </div>

            {/* Code Inputs Container */}
            <div className="flex flex-col items-center gap-6 sm:gap-8 w-full max-w-[440px]">
              {/* Code Input Boxes - Responsive sizing */}
              <div className="flex justify-center gap-1.5 sm:gap-2 w-full">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <Input
                    key={idx}
                    className={cn(
                      "h-12 w-12 sm:h-[60px] sm:w-[60px] rounded-[8px] text-center text-base sm:text-lg font-bold",
                      "border-2 transition-all",
                      code[`${idx}` as keyof ICode]
                        ? "border-[#008CFF] bg-white dark:bg-card text-black dark:text-foreground"
                        : "border-border bg-white dark:bg-card text-black dark:text-foreground",
                      "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-[#008CFF]"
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
                        if (value.length === 1 && idx < 5) {
                          const nextInput = document.querySelector(
                            `input[data-code-index="${idx + 1}"]`
                          ) as HTMLInputElement;
                          nextInput?.focus();
                        }
                      }
                    }}
                    onKeyDown={(e) => {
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
                    disabled={isCreatingUser}
                  />
                ))}
              </div>

              {/* Submit Button */}
              <Button
                onClick={confirmEmail}
                disabled={Object.values(code).some(v => v === "") || isCreatingUser}
                className="h-11 w-full rounded-[30px] bg-[#008CFF] px-6 font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-white hover:bg-[#0077d9] disabled:opacity-50"
                size="lg"
              >
                {isCreatingUser ? "Creating Account..." : "Submit"}
              </Button>

              {/* Resend Code Link */}
              <p className="font-outfit text-xs font-medium leading-4 text-black dark:text-foreground">
                Didn't receive code?{" "}
                <button
                  onClick={() => setCodeSent(false)}
                  className="text-[#008CFF] hover:underline"
                  disabled={isCreatingUser}
                >
                  Resend Code
                </button>
              </p>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center font-satoshi text-xs font-normal leading-4 tracking-[-0.1px] text-gray-600 dark:text-muted-foreground">
            Copyright © 2026 OutTheDoor- All Rights Reserved
          </p>
        </div>
      </div>
    );
  }

  // Initial Sign Up Form
  return (
    <div className="flex min-h-screen w-full bg-white dark:bg-background">
      {/* Left Side - Car Image */}
      <div className="hidden h-screen w-1/2 overflow-hidden lg:block lg:fixed lg:left-0 lg:top-0">
        <img
          src="/images/signin/car.png"
          alt="Car"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Right Side - Form */}
      <div className="flex w-full flex-col justify-between bg-white dark:bg-background px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 lg:w-1/2 lg:ml-auto min-h-screen">
        {/* Header - Logo & Theme */}
        <div className="flex justify-between items-center">
          <Link href="/" className="cursor-pointer transition-opacity hover:opacity-80">
            <img
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
              alt="Logo"
              className="h-[22px] sm:h-[26px]"
            />
          </Link>
          <ThemeToggler />
        </div>

        {/* Main Content - Centered */}
        <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 md:gap-10">
          {/* Title and Description */}
          <div className="flex flex-col items-center gap-1.5 text-center px-4">
            <h1 className="font-satoshi text-2xl sm:text-[28px] font-bold leading-tight sm:leading-[36px] tracking-[-0.5px] text-black dark:text-foreground">
              Sign Up
            </h1>
            <p className="font-satoshi text-sm leading-5 tracking-[-0.2px] text-gray-600 dark:text-muted-foreground">
              Please enter your information to create your account
            </p>
          </div>

          {/* Google Sign In Button - Responsive width */}
          <div className="w-full max-w-[440px] px-4 sm:px-0">
            <GoogleSigninButton text="Sign up" />
          </div>

          {/* Divider - Responsive width */}
          <div className="flex items-center justify-center gap-3 w-full max-w-[440px] px-4 sm:px-0">
            <span className="block h-px flex-1 bg-border dark:bg-border border-1"></span>
            <div className="inline-block bg-white px-3 text-base text-muted-foreground dark:bg-background dark:text-muted-foreground">
              OR
            </div>
            <span className="block h-px flex-1 bg-border dark:bg-border border-1"></span>
          </div>

          {/* Form - Responsive width and spacing */}
          <form className="w-full max-w-[440px] space-y-6 sm:space-y-8 px-4 sm:px-0">
            {/* Input Fields */}
            <div className="space-y-3 sm:space-y-3.5">
              {/* First Name and Last Name - Stack on mobile, side by side on larger screens */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                <div className="space-y-2">
                  <Label className="font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-black dark:text-foreground">
                    First Name
                  </Label>
                  <Input
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="h-[42px] rounded-lg border border-border bg-white dark:bg-card px-4 py-2.5 font-satoshi text-sm text-black dark:text-foreground tracking-[-0.16px] placeholder:text-muted-foreground"
                    maxLength={20}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-black dark:text-foreground">
                    Last Name
                  </Label>
                  <Input
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="h-[42px] rounded-lg border border-border bg-white dark:bg-card px-4 py-2.5 font-satoshi text-sm text-black dark:text-foreground tracking-[-0.16px] placeholder:text-muted-foreground"
                    maxLength={20}
                  />
                </div>
              </div>

              {/* Email Input */}
              <div className="space-y-2">
                <Label className="font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-black dark:text-foreground">
                  Email
                </Label>
                <Input
                  type="email"
                  placeholder="Enter Your Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-[42px] rounded-lg border border-border bg-white dark:bg-card px-4 py-2.5 font-satoshi text-sm text-black dark:text-foreground tracking-[-0.16px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <Label className="font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-black dark:text-foreground">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-[42px] w-full rounded-lg border border-border bg-white dark:bg-card px-4 py-2.5 pr-11 font-satoshi text-sm text-black dark:text-foreground tracking-[-0.16px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4.5 w-4.5" />
                    ) : (
                      <Eye className="h-4.5 w-4.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Password Confirmation Input */}
              <div className="space-y-2">
                <Label className="font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-black dark:text-foreground">
                  Password Confirmation
                </Label>
                <div className="relative">
                  <Input
                    type={showPasswordConfirmation ? "text" : "password"}
                    placeholder="Re-Enter Password"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    className="h-[42px] w-full rounded-lg border border-border bg-white dark:bg-card px-4 py-2.5 pr-11 font-satoshi text-sm text-black dark:text-foreground tracking-[-0.16px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPasswordConfirmation ? (
                      <EyeOff className="h-4.5 w-4.5" />
                    ) : (
                      <Eye className="h-4.5 w-4.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  className="h-3.5 w-3.5 rounded border border-border accent-[#008CFF]"
                />
                <label
                  htmlFor="remember"
                  className="font-satoshi text-xs font-bold leading-4 text-black dark:text-foreground"
                >
                  Remember me
                </label>
              </div>
            </div>

            {/* Sign Up Button */}
            <Button
              type="button"
              disabled={
                !firstName.trim() ||
                !lastName.trim() ||
                !email ||
                !password ||
                !passwordConfirmation ||
                password !== passwordConfirmation
              }
              onClick={async () => {
                const result = await postSignUp({ email, password });
                console.log("postSignUp result", result);

                if (!result || !result.code) {
                  dispatchNotification({
                    message: "Failed to send code",
                    type: "ERROR",
                  });
                  return;
                }

                setServerCode(result.code);
                setCodeSent(true);
                dispatchNotification({
                  message: "Email sent",
                  type: "SUCCESS",
                });
              }}
              className="h-11 w-full rounded-[30px] bg-[#008CFF] px-6 font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] text-white hover:bg-[#0077d9] disabled:opacity-50"
              size="lg"
            >
              Sign Up
            </Button>

            {/* Sign In Link */}
            <p className="font-outfit text-xs text-center font-medium leading-4 text-black dark:text-foreground">
              Already have an account?{" "}
              <a href="/auth/signin" className="text-[#008CFF] hover:underline">
                Sign in
              </a>
            </p>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center font-satoshi text-xs font-normal leading-4 tracking-[-0.1px] text-gray-600 dark:text-muted-foreground px-4">
          Copyright © 2026 OutTheDoor- All Rights Reserved
        </p>
      </div>
    </div>
  );
};

export default CreateAccount;
