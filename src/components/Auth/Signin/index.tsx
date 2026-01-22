"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import Image from "next/image";

import GoogleSigninButton from "../GoogleSigninButton";
// import GithubSigninButton from "../GithubSigninButton";
import SigninWithMagicLink from "../SigninWithMagicLink";
import SigninWithPassword from "../SigninWithPassword";
import ThemeToggler from "@/components/Common/Dashboard/Header/ThemeToggler";

export default function Signin() {
  const [signinOption] = useState<"password" | "magic-link">("password");
  const { theme } = useTheme();

  return (
    <div className="flex min-h-screen w-full bg-white dark:bg-background">
      {/* Left Side - Car Image */}
      <div className="hidden h-screen w-1/2 overflow-hidden lg:block lg:fixed lg:left-0 lg:top-0">
        <div className="relative h-full w-full">
          <Image
            src="/images/signin/car.webp" // public/images/signin/car.webp [web:31]
            alt="Car"
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 50vw, 0px"
            priority
            quality={75}
          // Note: placeholder="blur" needs a static import or blurDataURL. [web:37][page:1]
          />
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex w-full flex-col justify-between bg-white px-8 py-10 dark:bg-background lg:ml-auto lg:w-1/2 min-h-screen">
        {/* Header - Logo & Theme */}
        <div className="flex w-full items-center justify-between mb-3">
          <Link href="/" className="cursor-pointer">
            <Image
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
              alt="OutTheDoor Logo"
              width={140}
              height={26}
              className="h-[26px] w-auto"
              unoptimized
            />
          </Link>
          <ThemeToggler />
        </div>


        {/* Main Content - Centered */}
        <div className="flex flex-col items-center justify-center gap-10 flex-1">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <h1 className="font-satoshi text-[28px] font-bold leading-[36px] tracking-[-0.5px] text-black dark:text-foreground">
              Sign In
            </h1>
            <p className="font-satoshi text-sm leading-5 tracking-[-0.2px] text-gray-600 dark:text-muted-foreground">
              Please enter your email address and password to Login
            </p>
          </div>

          <div className="space-y-3 w-full max-w-[500px]">
            <GoogleSigninButton text="Sign in" />
            {/* <GithubSigninButton text="Sign in" /> */}
          </div>

          <div className="flex items-center justify-center gap-3 w-full max-w-[500px]">
            <span className="block h-px flex-1 bg-border dark:bg-border border-1" />
            <div className="inline-block bg-white px-3 text-base text-muted-foreground dark:bg-background dark:text-muted-foreground">
              OR
            </div>
            <span className="block h-px flex-1 bg-border dark:bg-border border-1" />
          </div>

          <div className="w-full max-w-[440px]">
            {signinOption === "magic-link" ? <SigninWithMagicLink /> : <SigninWithPassword />}
          </div>

          <p className="font-outfit text-xs text-center font-medium leading-4 text-black dark:text-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/auth/signup" className="text-[#008CFF] hover:underline">
              Sign up
            </Link>
          </p>
        </div>

        <p className="text-center font-satoshi text-xs font-normal leading-4 tracking-[-0.1px] text-gray-600 dark:text-muted-foreground">
          Copyright © 2026 OutTheDoor- All Rights Reserved
        </p>
      </div>
    </div>
  );
}
