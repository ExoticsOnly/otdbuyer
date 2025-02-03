import React from "react";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="relative z-1 mt-auto overflow-hidden bg-black py-17.5 lg:py-22.5 xl:py-27.5">
      <div className="mx-auto max-w-[1170px] px-4 sm:px-8 xl:px-0">
        {/* <!-- footer menu start --> */}
        <div className="flex flex-wrap gap-10 lg:justify-between xl:flex-nowrap xl:gap-20">
          <div className="w-full max-w-[275px]">
            <Link href="/">
              <Image
                src="/images/logo/logo-light.svg"
                alt="Logo"
                width={214}
                height={40}
              />
            </Link>
            <p className="mt-5 text-gray-5">
              No Surprises.
              <br />
              Just Straightforward Pricing for Every Car
            </p>

            <p className="mt-11 flex items-center gap-2">
              <a href="">Privacy Policy</a>
            </p>
          </div>

          <div className="flex w-full flex-col justify-between gap-10 sm:w-auto  xl:gap-20 flex-grow">
			
            <div className="flex w-full justify-between">
              <div className="w-full sm:w-auto">
                <h2 className="mb-5 font-satoshi text-lg font-bold -tracking-[0.2px] text-white">
                  <a
                    className="text-gray-5 duration-200 ease-out hover:text-white"
                    href="#"
                  >
                    Overview
                  </a>
                </h2>
              </div>

              <div className="w-full sm:w-auto">
                <h2 className="mb-5 font-satoshi text-lg font-bold -tracking-[0.2px] text-white">
                  <a
                    className="text-gray-5 duration-200 ease-out hover:text-white"
                    href={process.env.NEXT_PUBLIC_DEALER_CLIENT_URL + "/signup"}
                  >
                    Dealer Sign Up
                  </a>
                </h2>
              </div>

              <div className="w-full sm:w-auto">
                <h2 className="mb-5 font-satoshi text-lg font-bold -tracking-[0.2px] text-white">
                  <a
                    className="text-gray-5 duration-200 ease-out hover:text-white"
                    href="#"
                  >
                    Pricing
                  </a>
                </h2>
              </div>
            </div>

            <div className="flex w-full justify-between">
              <div className="w-full sm:w-auto">
                <h2 className="mb-5 font-satoshi text-lg font-bold -tracking-[0.2px] text-white">
                  <a
                    className="text-gray-5 duration-200 ease-out hover:text-white"
                    href="/find-your-car"
                  >
                    Find a car
                  </a>
                </h2>
              </div>

              <div className="w-full sm:w-auto">
                <h2 className="mb-5 font-satoshi text-lg font-bold -tracking-[0.2px] text-white">
                  <a
                    className="text-gray-5 duration-200 ease-out hover:text-white"
                    href={process.env.NEXT_PUBLIC_DEALER_CLIENT_URL + "/login"}
                  >
                    Dealer Sign In
                  </a>
                </h2>
              </div>

              <div className="w-full sm:w-auto">
                <h2 className="mb-5 font-satoshi text-lg font-bold -tracking-[0.2px] text-white">
                  <a
                    className="text-gray-5 duration-200 ease-out hover:text-white"
                    href="#"
                  >
                    Contact Us
                  </a>
                </h2>
              </div>
            </div>

          </div>
        </div>
		<br />
		<br />
		<div className="text-center">Copywright &copy; {new Date().getFullYear()} OutTheDoor</div>
        {/* <!-- footer menu end --> */}
      </div>

      {/* <!-- bg shapes --> */}
      <div className="hidden sm:block">
        <div className="absolute bottom-0 left-0 -z-1">
          <Image
            src="/images/footer/footer-grid-01.svg"
            alt="grid"
            width={305}
            height={305}
          />
        </div>
        <div className="absolute right-0 top-0 -z-1">
          <Image
            src="/images/footer/footer-grid-02.svg"
            alt="grid"
            width={305}
            height={305}
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
