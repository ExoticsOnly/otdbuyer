"use client";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import Link from "next/link";
// import GithubSigninButton from "../GithubSigninButton";
// import GoogleSigninButton from "../GoogleSigninButton";
import SigninWithMagicLink from "../SigninWithMagicLink";
import SignupWithPassword from "../SignupWithPassword";
import ThemeToggler from "@/components/Common/Dashboard/Header/ThemeToggler";


export default function Signup() {
  const [signinOption, setSigninOption] = useState("password");
  const [userType, setUserType] = useState("buyer");
  const { theme } = useTheme();
  const router = useRouter();

  // Handle redirection when dealer is selected
  useEffect(() => {
    if (userType === "dealer") {
      router.push("/auth/signup/dealer");
    }
  }, [userType, router]);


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
          <div className="flex flex-col text-center dark:text-white">
            <h1 className="dark:text-white">Sign Up</h1>
            <p>
              Please enter your email address and create password to Sign Up
            </p>
            <br />
          </div>

          {/* User Type Toggle - Buyer/Dealer */}
          {/* User Type Toggle - Buyer/Dealer */}
          <div className="mb-7.5 flex w-full items-center justify-between gap-1.5 rounded-10 border border-stroke p-1 dark:border-stroke-dark">
            <button
              onClick={() => setUserType("buyer")}
              className={`flex h-[38px] w-full items-center justify-center rounded-lg font-satoshi text-base font-medium tracking-[-.2px] transition-all ${userType === "buyer"
                ? "bg-primary/[.08] text-primary"
                : "text-dark dark:text-white"
                }`}
            >
              For Buyer
            </button>
            <button
              onClick={() => setUserType("dealer")}
              className={`flex h-[38px] w-full items-center justify-center rounded-lg font-satoshi text-base font-medium tracking-[-.2px] transition-all ${userType === "dealer"
                ? "bg-primary/[.08] text-primary"
                : "text-dark dark:text-white"
                }`}
            >
              For Dealer
            </button>
          </div>



          {/* <div className="space-y-3 pb-7.5">
            <GoogleSigninButton text="Sign up" />


            <GithubSigninButton text="Sign up" />
          </div> */}
          {/* <div className="mb-7.5 flex items-center justify-center">
            <span className="block h-px w-full bg-stroke dark:bg-stroke-dark"></span>
            <div className="inline-block bg-white px-3 text-base text-body dark:bg-[#151F34] dark:text-gray-5">
              OR
            </div>
            <span className="block h-px w-full bg-stroke dark:bg-stroke-dark"></span>
          </div> */}


          {/* <div className="mb-4.5 flex w-full items-center justify-between gap-1.5 rounded-10 border border-stroke p-1 dark:border-stroke-dark">
            <button
              onClick={() => setSigninOption("magic-link")}
              className={`h-[38px] w-full rounded-lg font-satoshi text-base font-medium tracking-[-.2px] ${
                signinOption === "magic-link"
                  ? "bg-primary/[.08] text-primary"
                  : "text-dark dark:text-white"
              }`}
            >
              Magic Link
            </button>
            <button
              onClick={() => setSigninOption("password")}
              className={`h-[38px] w-full rounded-lg font-satoshi text-base font-medium tracking-[-.2px] ${
                signinOption === "password"
                  ? "bg-primary/[.08] text-primary"
                  : "text-dark dark:text-white"
              }`}
            >
              Email
            </button>
          </div> */}


          <div>
            {signinOption === "magic-link" ? (
              <SigninWithMagicLink />
            ) : (
              <SignupWithPassword />
            )}
          </div>


          <p className="text-center font-satoshi text-base font-medium text-dark dark:text-white">
            Already have an account?{" "}
            <Link
              href="/auth/signin"
              className="ml-1 inline-block text-primary"
            >
              Login →
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
