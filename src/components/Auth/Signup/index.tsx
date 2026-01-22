"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import GithubSigninButton from "../GithubSigninButton";
import GoogleSigninButton from "../GoogleSigninButton";
import SigninWithMagicLink from "../SigninWithMagicLink";
import SignupWithPassword from "../SignupWithPassword";
import ThemeToggler from "@/components/Common/Dashboard/Header/ThemeToggler";

export default function Signup() {
  const [signinOption, setSigninOption] = useState("password");
  const [userType, setUserType] = useState("buyer");
  const { theme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (userType === "dealer") {
      router.push("/auth/signup");
    }
  }, [userType, router]);

  return (
    <>
      <div className="flex min-h-screen w-full bg-white dark:bg-background">
        {/* Left Side - Car Image */}
        <div className="hidden h-screen w-1/2 overflow-hidden lg:block lg:fixed lg:left-0 lg:top-0">
          <div className="relative h-full w-full">
            <Image
              // If you haven't converted yet, use: "/images/signin/car.png"
              src="/images/signin/car.webp"
              alt="Car"
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 50vw, 0px"
              priority
              quality={75}
            // Note: placeholder="blur" requires blurDataURL or static import. [page:2]
            />
          </div>
        </div>

        {/* Right Side - Sign Up Form */}
        <div className="flex w-full flex-col bg-white dark:bg-background px-12 py-16 lg:w-1/2 lg:ml-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            {/* SVG: keep unoptimized (no resizing/format benefits). [page:2] */}
            <Link href="/" className="cursor-pointer transition-opacity hover:opacity-80">
              <Image
                src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
                alt="OutTheDoor Logo"
                width={160}
                height={30}
                className="h-[30px] w-auto"
                unoptimized
              />
            </Link>
            <ThemeToggler />
          </div>


          {/* Main Content - Centered */}
          <div className="flex flex-1 flex-col items-center justify-center gap-8">
            {/* Title and Description */}
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="font-satoshi text-[35px] font-bold leading-[45px] tracking-[-0.5px] text-black dark:text-foreground">
                Sign Up
              </h1>
              <p className="font-satoshi text-base font-normal leading-6 tracking-[-0.2px] text-gray-600 dark:text-muted-foreground">
                Please enter your email address and create password to Sign Up
              </p>
            </div>

            {/* Form Container */}
            <div className="w-full max-w-[496px] space-y-8">
              {/* User Type Toggle */}
              {/*
              <div className="flex w-full items-center justify-between gap-1.5 rounded-[10px] border border-border dark:border-border p-1">
                <button
                  onClick={() => setUserType("buyer")}
                  className={`flex h-[38px] w-full items-center justify-center rounded-lg font-satoshi text-base font-medium tracking-[-0.2px] transition-all ${
                    userType === "buyer"
                      ? "bg-primary/[.08] text-primary"
                      : "text-black dark:text-foreground"
                  }`}
                >
                  For Buyer
                </button>
                <button
                  onClick={() => setUserType("dealer")}
                  className={`flex h-[38px] w-full items-center justify-center rounded-lg font-satoshi text-base font-medium tracking-[-0.2px] transition-all ${
                    userType === "dealer"
                      ? "bg-primary/[.08] text-primary"
                      : "text-black dark:text-foreground"
                  }`}
                >
                  For Dealer
                </button>
              </div>
              */}

              {/* Google and GitHub Sign-Up Buttons */}
              <div className="space-y-3">
                <GoogleSigninButton text="Sign up" />
                {/* If you want GitHub too:
                <GithubSigninButton text="Sign up" />
                */}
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
                  <SignupWithPassword />
                )}
              </div>

              {/* Sign In Link */}
              <p className="text-center font-satoshi text-base font-medium text-black dark:text-foreground">
                Already have an account?{" "}
                <Link
                  href="/auth/signin"
                  className="ml-1 inline-block text-primary hover:underline"
                >
                  Login →
                </Link>
              </p>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center font-satoshi text-sm font-normal leading-5 tracking-[-0.1px] text-gray-600 dark:text-muted-foreground">
            Copyright © 2026 OutTheDoor- All Rights Reserved
          </p>
        </div>
      </div>
    </>
  );
}
