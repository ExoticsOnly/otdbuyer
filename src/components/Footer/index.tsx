import React from "react";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="relative mt-auto overflow-hidden bg-[#F7F7F7] dark:bg-background py-12 sm:py-16 lg:py-20">
      {/* Background grid lines */}
      <div className="absolute inset-0 pointer-events-none">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1440 634"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          <path
            opacity="0.06"
            d="M83.389 -222.052V1229.95M174.139 -222.052V1229.95M264.889 -222.052V1229.95M355.639 -222.052V1229.95M446.389 -222.052V1229.95M537.139 -222.052V1229.95M627.889 -222.052V1229.95M-6 -132.209H1446M-6 -41.4593H1446M-6 49.2907H1446M-6 140.041H1446M-6 230.791H1446M-6 321.541H1446M-6 412.291H1446M809.389 -222.052V1229.95M719.093 503.948V-222.052M900.139 -222.052V1229.95M990.889 -222.052V1229.95M1081.64 -222.052V1229.95M1172.39 -222.052V1229.95M1263.14 -222.052V1229.95M1353.89 -222.052V1229.95M720 503.041H1446M-6 593.791H1446M-6 684.541H1446M-6 775.291H1446M-6 866.041H1446M-6 956.791H1446M-6 1047.54H1446M-6 1138.29H1446"
            stroke="#070708"
            className="dark:stroke-foreground"
            strokeWidth="2"
            strokeDasharray="18.15 18.15"
          />
        </svg>
      </div>

      {/* Asterisk decoration - bottom left - hidden on mobile */}
      <div className="absolute -bottom-[33px] -left-[43px] pointer-events-none z-20 hidden md:block">
        <svg width="154" height="151" viewBox="0 0 111 118" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M-11.9067 75.614L-43 57.6476L-20.0825 17.9665L11.0289 35.9019L11.0465 0H56.8821L56.8996 35.9019L88.0107 17.9665L110.929 57.6476L79.835 75.614L110.929 93.5804L88.0107 133.262L56.8996 115.326L56.8821 151.228H11.0465L11.0289 115.326L-20.0825 133.262L-43 93.5804L-11.9067 75.614Z"
            fill="#E9E9E9"
            className="dark:fill-neutral-900"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1272px] px-4 sm:px-6 md:px-8 xl:px-0">
        {/* Main content wrapper */}
        <div className="flex flex-col items-center">

          {/* Top section with logo and navigation */}
          <div className="flex w-full flex-col lg:flex-row gap-8 sm:gap-10 lg:gap-16 lg:justify-between">

            {/* Left column - Logo and tagline */}
            <div className="w-full lg:max-w-[307px] text-center lg:text-left">
              <Link href="/" className="inline-block mb-4 sm:mb-6">
                <Image
                  src="/images/logo/logo-light.svg"
                  alt="OutTheDoor Logo"
                  width={210}
                  height={66}
                  className="h-auto w-[160px] sm:w-[180px] md:w-[210px] dark:hidden"
                />
                <Image
                  src="/images/logo/logo.svg"
                  alt="OutTheDoor Logo"
                  width={180}
                  height={86}
                  className="h-auto w-[140px] sm:w-[160px] md:w-[180px] hidden dark:block"
                />
              </Link>

              <p className="text-sm sm:text-[15px] md:text-[16px] leading-relaxed sm:leading-[25px] font-medium tracking-[-0.3px] text-[#424242] dark:text-foreground mb-4 sm:mb-6">
                No Surprises.<br />
                Just Straightforward Pricing for Every Car
              </p>
            </div>

            {/* Right section - Navigation columns */}
            <div className="flex flex-wrap justify-center lg:justify-end gap-8 sm:gap-12 md:gap-16 lg:gap-20 xl:gap-32">

              {/* Column 1 */}
              <div className="flex flex-col gap-6 sm:gap-8 md:gap-12 items-center lg:items-start">
                <Link
                  href="#"
                  className="text-base sm:text-lg font-medium leading-7 tracking-[-0.2px] text-[#424242] dark:text-foreground hover:text-[#008CFF] dark:hover:text-primary transition-colors"
                >
                  Overview
                </Link>
                <Link
                  href="/find-your-car"
                  className="text-base sm:text-lg font-medium leading-7 tracking-[-0.2px] text-[#424242] dark:text-foreground hover:text-[#008CFF] dark:hover:text-primary transition-colors"
                >
                  Find a car
                </Link>
              </div>

              {/* Column 2 */}
              <div className="flex flex-col gap-6 sm:gap-8 md:gap-12 items-center lg:items-start">
                <Link
                  href="/auth/signup/dealer"
                  className="text-base sm:text-lg font-medium leading-7 tracking-[-0.2px] text-[#424242] dark:text-foreground hover:text-[#008CFF] dark:hover:text-primary transition-colors whitespace-nowrap"
                >
                  Pricing
                </Link>
                <Link
                  href={"/auth/signup/dealer"}
                  className="text-base sm:text-lg font-medium leading-7 tracking-[-0.2px] text-[#424242] dark:text-foreground hover:text-[#008CFF] dark:hover:text-primary transition-colors whitespace-nowrap"
                >
                  Become a seller
                </Link>
              </div>

              {/* Column 3 */}
              <div className="flex flex-col gap-6 sm:gap-8 md:gap-12 items-center lg:items-start">
                <Link
                  href="#"
                  className="text-base sm:text-lg font-medium leading-7 tracking-[-0.2px] text-[#424242] dark:text-foreground hover:text-[#008CFF] dark:hover:text-primary transition-colors whitespace-nowrap"
                >
                  Contact us
                </Link>
              </div>

            </div>
          </div>

          {/* Social media icons */}
          <div className="flex items-center justify-center flex-wrap gap-6 sm:gap-8 md:gap-12 mt-12 sm:mt-16 md:mt-20">
            <a
              href={process.env.LINKEDIN_URL || "#"}
              target="_blank"
              className="flex h-[44px] w-[44px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-full bg-[#008CFF] dark:bg-primary transition-all hover:bg-[#0077d9] dark:hover:bg-primary/90"
              aria-label="LinkedIn"
            >
              <svg className="h-6 w-6 sm:h-7 sm:w-7" viewBox="0 0 24 24" fill="none">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" fill="white" className="dark:fill-primary-foreground" />
              </svg>
            </a>

            <a
              href={process.env.INSTAGRAM_URL || "#"}
              target="_blank"
              className="flex h-[44px] w-[44px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-full bg-[#008CFF] dark:bg-primary transition-all hover:bg-[#0077d9] dark:hover:bg-primary/90"
              aria-label="Instagram"
            >
              <svg className="h-6 w-6 sm:h-7 sm:w-7" viewBox="0 0 24 24" fill="none">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" fill="white" className="dark:fill-primary-foreground" />
              </svg>
            </a>

            <a
              href={process.env.FACEBOOK_URL || "#"}
              target="_blank"
              className="flex h-[44px] w-[44px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-full bg-[#008CFF] dark:bg-primary transition-all hover:bg-[#0077d9] dark:hover:bg-primary/90"
              aria-label="Facebook"
            >
              <svg className="h-6 w-6 sm:h-7 sm:w-7" viewBox="0 0 24 24" fill="none">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="white" className="dark:fill-primary-foreground" />
              </svg>
            </a>

            <a
              href={process.env.TWITTER_URL || "#"}
              target="_blank"
              className="flex h-[44px] w-[44px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-full bg-[#008CFF] dark:bg-primary transition-all hover:bg-[#0077d9] dark:hover:bg-primary/90"
              aria-label="Twitter"
            >
              <svg className="h-6 w-6 sm:h-7 sm:w-7" viewBox="0 0 24 24" fill="none">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" fill="white" className="dark:fill-primary-foreground" />
              </svg>
            </a>

            <a
              href={process.env.TIKTOK_URL || "#"}
              target="_blank"
              className="flex h-[44px] w-[44px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-full bg-[#008CFF] dark:bg-primary transition-all hover:bg-[#0077d9] dark:hover:bg-primary/90"
              aria-label="TikTok"
            >
              <img src="/assets/footer/tiktok.svg" alt="TikTok" className="h-6 w-6 sm:h-7 sm:w-7 dark:invert" />
            </a>
          </div>

        </div>

        {/* Bottom section - Copyright */}
        <div className="mt-12 sm:mt-16 md:mt-20 lg:mt-[80px] flex flex-col items-center">
          <div className="h-px w-full bg-[#B1B1B1] dark:bg-border opacity-50 mb-2"></div>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8 mt-4 text-[#7E7E7E] text-xs sm:text-sm mb-5 sm:mb-7 px-2">
            <Link href="/privacy-policy" target="_blank" className="hover:text-[#008CFF] transition-colors">Privacy Policy</Link>
            <Link href="/cookie-policy" target="_blank" className="hover:text-[#008CFF] transition-colors">Cookie Policy</Link>
            <Link href="/return-policy" target="_blank" className="hover:text-[#008CFF] transition-colors">Return Policy</Link>
            <Link href="/responsible-ai-policy" target="_blank" className="hover:text-[#008CFF] transition-colors whitespace-nowrap">Responsible AI Policy</Link>
            <Link href="/disclaimer" target="_blank" className="hover:text-[#008CFF] transition-colors">Disclaimer</Link>
            <Link href="/terms-and-conditions" target="_blank" className="hover:text-[#008CFF] transition-colors whitespace-nowrap">Terms & Conditions</Link>
            <a href="#" className="termly-display-preferences hover:text-[#008CFF] transition-colors whitespace-nowrap">Consent Preferences</a>
          </div>
          <p className="text-balance text-xs sm:text-sm leading-4 tracking-[-0.2px] text-[#7E7E7E] dark:text-muted-foreground text-center px-4">
            Copyright © {new Date().getFullYear()} OutTheDoor
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
