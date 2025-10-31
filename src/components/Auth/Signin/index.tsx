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
      <div className="flex">
        <div className="h-full w-1/2">
          <img src="/images/signin/car.png" />
        </div>

        <div className="mx-auto w-full max-w-[400px] px-4 py-15">
          <div className="flex justify-between">
            <img
              src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
            />
            <ThemeToggler />
          </div>
          <br />
          <br />
          <br />
          <br />
          <br />
          <div className="flex flex-col text-center">
            <h1 className="dark:text-white">Login</h1>
            <p>
              Please enter your email address and create password to Login
            </p>
            <br />
          </div>

          {/* UNCOMMENTED: Google and GitHub Sign-In Buttons */}
          <div className="space-y-3 pb-7.5">
            <GoogleSigninButton text="Sign in" />
            {/* <GithubSigninButton text="Sign in" /> */}
          </div>

          <div className="mb-7.5 flex items-center justify-center">
            <span className="block h-px w-full bg-stroke dark:bg-stroke-dark"></span>
            <div className="inline-block bg-white px-3 text-base text-body dark:bg-[#151F34] dark:text-gray-5">
              OR
            </div>
            <span className="block h-px w-full bg-stroke dark:bg-stroke-dark"></span>
          </div>

          <div>
            {signinOption === "magic-link" ? (
              <SigninWithMagicLink />
            ) : (
              <SigninWithPassword />
            )}
          </div>

          <p className="text-center font-satoshi text-base font-medium text-dark dark:text-white">
            Don't have an account?{" "}
            <Link
              href="/auth/signup"
              className="ml-1 inline-block text-primary"
            >
              Sign Up →
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
