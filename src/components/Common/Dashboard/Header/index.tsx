"use client";
import Image from "next/image";

import AccountButton from "./AccountButton";
import Notifications from "./NotificationMenu/Notifications";
import ThemeToggler from "./ThemeToggler";
import { useSession } from "next-auth/react";
import logoLight from "@/../public/images/logo/logo-light.svg";
import logo from "@/../public/images/logo/logo.svg";

export default function Header({ openSidebar, setOpenSidebar }: any) {
  const { data: session } = useSession();

  const userRole = session?.user?.role;

  return (
    <div className="sticky top-0 z-999 flex items-center justify-center border-b border-stroke bg-white px-5 py-5 dark:border-stroke-dark dark:bg-gray-dark md:px-10">
      <div onClick={() => setOpenSidebar(!openSidebar)} className="lg:hidden ">
        <span className="relative block h-5.5 w-5.5 cursor-pointer">
          <span className="du-block absolute right-0 h-full w-full">
            <span className="relative left-0 top-0 my-1 block h-0.5 w-full rounded-sm bg-black delay-[0] duration-200 ease-in-out dark:bg-white"></span>
            <span className="relative left-0 top-0 my-1 block h-0.5 w-full rounded-sm bg-black delay-[0] duration-200 ease-in-out dark:bg-white"></span>
            <span className="relative left-0 top-0 my-1 block h-0.5 w-full rounded-sm bg-black delay-[0] duration-200 ease-in-out dark:bg-white"></span>
          </span>
        </span>
      </div>

      <div className="items-center flex justify-between w-full">
        <div>
          {/* <Image src={logo} alt="Logo" /> */}
        </div>
        {/* {userRole === "USER" && (
          <div className="items-center flex flex-row justify-around w-full">
            <a href="/find-your-car?page=1">Find your Car</a>
            <a href="/sell-your-car">Sell your Car</a>
            <a href="/about">About</a>
            <a href={"/auth/signup/dealer"}>
              Dealer Sign Up
            </a>
            <a href="">Research</a>
          </div>
        )} */}

        <div className="flex items-center justify-end gap-5 w-[30%]">
          {/* Wrap ThemeToggler to prevent stretching */}
          <div className="flex-shrink-0">
            <ThemeToggler />
          </div>
          {/* <Notifications role={session?.user?.role as string} /> */}
          <AccountButton user={session?.user} company={session?.user?.company} />
        </div>
      </div>
    </div>
  );
}
