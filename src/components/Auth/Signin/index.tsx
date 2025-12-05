"use client";
import { useState } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";

import GoogleSigninButton from "../GoogleSigninButton";
import GithubSigninButton from "../GithubSigninButton";
import SigninWithMagicLink from "../SigninWithMagicLink";
import SigninWithPassword from "../SigninWithPassword";
import DemoSignin from "./DemoSignin";
import ThemeToggler from "@/components/Common/Dashboard/Header/ThemeToggler";

export default function Signin() {
  const [signinOption, setSigninOption] = useState("password");
  const { theme } = useTheme();

  return (
    <>
      <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-background">

        {/* Left Side - Car Image */}
        <div className="hidden h-full w-1/2 overflow-hidden lg:block">
          <img
            src="/images/signin/car.png"
            alt="Car"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Right Side - Login Form */}
        <div className="flex w-full flex-col justify-between bg-white dark:bg-background px-12 py-16 lg:w-1/2">

          {/* Header */}
          <div className="flex items-center justify-between">
            <img
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
              alt="OutTheDoor Logo"
              className="h-[30px] w-auto"
            />
            <ThemeToggler />
          </div>

          {/* Main Content - Centered */}
          <div className="flex flex-col items-center justify-center gap-16">

            {/* Title and Description */}
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="font-satoshi text-[35px] font-bold leading-[45px] tracking-[-0.5px] text-black dark:text-foreground">
                Sign In
              </h1>
              <p className="font-satoshi text-base font-normal leading-6 tracking-[-0.2px] text-gray-600 dark:text-muted-foreground">
                Please enter your email address and password to Login
              </p>
            </div>

            {/* Form Container */}
            <div className="w-full max-w-[496px] space-y-8">

              {/* Google and GitHub Sign-In Buttons */}
              <div className="space-y-3">
                <GoogleSigninButton text="Sign in" />
              </div>

              {/* Divider */}
              <div className="flex items-center justify-center gap-3">
                <span className="block h-px flex-1 bg-border dark:bg-border"></span>
                <div className="inline-block bg-white px-3 text-base text-muted-foreground dark:bg-background dark:text-muted-foreground">
                  OR
                </div>
                <span className="block h-px flex-1 bg-border dark:bg-border"></span>
              </div>

              {/* Password/Magic Link Form */}
              <div>
                {signinOption === "magic-link" ? (
                  <SigninWithMagicLink />
                ) : (
                  <SigninWithPassword />
                )}
              </div>

              {/* Sign Up Link */}
              <p className="text-center font-satoshi text-base font-medium text-black dark:text-foreground">
                Don't have an account?{" "}
                <Link
                  href="/auth/signup"
                  className="ml-1 inline-block text-primary hover:underline"
                >
                  Sign Up →
                </Link>
              </p>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-20 text-center font-satoshi text-sm font-normal leading-5 tracking-[-0.1px] text-gray-600 dark:text-muted-foreground">
            Copyright © 2024 OutTheDoor- All Rights Reserved
          </p>
        </div>

      </div>
    </>
  );
}
