// app/dealers/page.tsx
"use client";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { TrendingDown, EyeOff, UserX, MessageSquareOff, FileX, BarChartBig, Link2, LinkIcon, Sparkle, Sparkles, TrendingUp } from 'lucide-react';
import { Store, Building2, Laptop, BarChart3 } from 'lucide-react';
import { Card } from "@/components/ui/card";
import { CarIcon } from "../auth/signup/dealer/components/Car";
import { pricingData } from "@/pricing/dealer/pricingData";
import { cn } from "@/lib/utils";
import { MessageSquareText, Send, Phone, MessageCircleMore, Facebook, MailOpen, Check } from 'lucide-react';

const DealersPage = () => {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? (resolvedTheme || theme) : "light";

  return (
    <div className="bg-white dark:bg-[#282828] overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="bg-[#E9E9E9] dark:bg-background px-8 py-10 sm:px-6.5 sm:py-13 lg:px-42 lg:py-22">
        <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row items-center justify-between mt-10 gap-5">
          <div className="w-full lg:w-[40%] sm:ml-15 flex flex-col items-center lg:items-start text-center lg:text-left justify-center">
            <h1 className="text-2xl sm:text-4xl lg:text-4xl text-[#070708] dark:text-[#FFFFFF] font-bold">
              The Most Transparent Way to Sell Cars Online
            </h1>

            {/* <div className="h-3 sm:h-5" /> */}

            <p className="text-base sm:text-lg lg:text-xl text-[#424242] dark:text-[#D1D1D1]">
              Flat monthly pricing. Higher-quality buyers.
              <br className="hidden sm:block" />
              No contracts. No hidden fees. No games.
            </p>

            <div className="h-5" />

            <ul className="space-y-2.5 text-left text-[#424242] dark:text-[#D1D1D1]">
              <li className="flex items-start gap-1.5">
                <span className="text-[#008CFF] mt-0.5">✓</span>
                <span>Real out-the-door pricing</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#008CFF] mt-0.5">✓</span>
                <span>Buyers closer to purchase</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#008CFF] mt-0.5">✓</span>
                <span>Unified messaging across all channels</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#008CFF] mt-0.5">✓</span>
                <span>DealerCenter integration</span>
              </li>
            </ul>

            <div className="h-5 sm:h-8" />

            <div className="w-full flex flex-col sm:flex-row gap-2.5 sm:gap-3 sm:justify-center lg:justify-start">
              <Link
                href="/demo"
                className="primary inline-flex items-center justify-center px-5 py-2.5 rounded-3xl w-full sm:w-auto text-center"
              >
                Request a Demo
              </Link>
              <Link
                href="#video-demo"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-3xl w-full sm:w-auto text-center border border-[#070708] dark:border-[#FFFFFF] text-[#070708] dark:text-[#FFFFFF] hover:bg-[#070708] hover:text-white dark:hover:bg-[#FFFFFF] dark:hover:text-[#070708] transition-colors"
              >
                See How It Works
              </Link>
            </div>

            <div className="h-5" />

            <p className="text-xs text-[#424242] dark:text-[#D1D1D1]">
              Trusted by independent and franchise dealers nationwide
            </p>
          </div>

          <div className="w-full lg:w-[70%] flex items-center">
            <Image
              src={
                currentTheme === "dark"
                  ? "/dealer-benefits/dealer-dashboard-preview-dark.png"
                  : "/dealer-benefits/dealer-dashboard-preview-light.png"
              }
              alt="Dealer Dashboard Preview"
              width={2000}
              height={1400}
              quality={100}
              priority
              className="w-full h-auto rounded-lg shadow-2xl"
              unoptimized
            />
          </div>
        </div>
      </section>

      {/* 2. VIDEO WALKTHROUGH SECTION */}
      <section id="video-demo" className="bg-white dark:bg-[#282828] px-6 py-8 sm:px-12 sm:py-10 lg:px-40 lg:py-16">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-3">
              See OutTheDoor.ai in Action
            </h2>
            <p className="text-base sm:text-lg text-[#424242] dark:text-[#D1D1D1]">
              A complete walkthrough of how dealers list inventory, manage leads, and close faster.
            </p>
          </div>

          {/* Video Container */}
          <div className="max-w-3xl mx-auto">
            <div className="relative w-full bg-[#F7F7F7] dark:bg-background rounded-lg overflow-hidden shadow-xl" style={{ paddingBottom: '56.25%' }}>
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Replace with actual video embed */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-[#008CFF] rounded-full flex items-center justify-center mx-auto mb-3 cursor-pointer hover:bg-[#0070CC] transition-colors">
                    <svg className="w-6.5 h-6.5 text-white ml-1" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                    </svg>
                  </div>
                  <p className="text-[#424242] dark:text-[#D1D1D1] font-medium">
                    Watch the 2-Minute Dealer Demo
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 px-4 sm:px-8 md:px-16 lg:px-24">
            <h3 className="text-lg sm:text-xl text-[#070708] dark:text-[#FFFFFF] font-semibold mb-4 text-center">
              What You'll See in This Demo:
            </h3>
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-[#424242] dark:text-[#D1D1D1]">
                <div className="flex items-center gap-2.5">
                  <span className="text-[#008CFF] text-lg">•</span>
                  <span>How inventory syncs automatically</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#008CFF] text-lg">•</span>
                  <span>How buyers see real out-the-door pricing</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#008CFF] text-lg">•</span>
                  <span>How leads arrive in your unified inbox</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#008CFF] text-lg">•</span>
                  <span>How messaging works across channels</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#008CFF] text-lg">•</span>
                  <span>How pricing insights drive faster sales</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-base text-[#424242] dark:text-[#D1D1D1] mb-3">
              Ready to see it live?
            </p>
            <Link
              href="/demo"
              className="primary inline-flex items-center justify-center px-5 py-2.5 rounded-3xl"
            >
              Request a Personalized Demo
            </Link>
            <p className="text-xs text-[#424242] dark:text-[#D1D1D1] mt-3">
              No signup required. No sales pressure. Just the platform.
            </p>
          </div>
        </div>
      </section>


      {/* 3. THE PROBLEM SECTION */}


      <section className="bg-[#F7F7F7] dark:bg-background px-6 py-8 sm:px-12 sm:py-10 lg:px-40 lg:py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-3">
              Why Dealers Are Leaving Traditional Listing Platforms
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: <TrendingDown className="w-5 h-5" />,
                title: "Pay-per-lead pricing that punishes success",
                description: "Your costs shouldn't increase when you're doing well"
              },
              {
                icon: <EyeOff className="w-5 h-5" />,
                title: "Hidden fees and opaque pricing models",
                description: "No more surprise charges or unclear billing"
              },
              {
                icon: <UserX className="w-5 h-5" />,
                title: "Low-intent shoppers and lead spam",
                description: "Stop wasting time on unqualified leads"
              },
              {
                icon: <MessageSquareOff className="w-5 h-5" />,
                title: "Limited communication channels",
                description: "Meet buyers where they already are"
              },
              {
                icon: <FileX className="w-5 h-5" />,
                title: "Long-term contracts with poor ROI visibility",
                description: "Flexibility without commitment"
              },
              {
                icon: <BarChartBig className="w-5 h-5" />,
                title: "Black-box reporting",
                description: "Get real insights into your performance"
              }
            ].map((item, index) => (
              <div
                key={index}
                className="bg-white dark:bg-[#282828] p-5 rounded-lg border-l-4 border-red-500 hover:border-red-600 transition-all duration-200 shadow-sm hover:shadow-md group"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center justify-center text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-[#070708] dark:text-[#FFFFFF] mb-1.5 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[#424242] dark:text-[#D1D1D1] text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <p className="text-lg sm:text-xl text-[#070708] dark:text-[#FFFFFF] font-semibold">
              Traditional platforms profit from volume.
            </p>
            <p className="text-lg sm:text-xl text-[#008CFF] font-bold mt-1.5">
              We profit from your success.
            </p>
          </div>
        </div>
      </section>

      {/* 4. TRANSPARENT PRICING SECTION */}
      <section className="bg-white dark:bg-[#282828] px-6 py-8 sm:px-12 sm:py-10 lg:px-40 lg:py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-3">
              Simple, Transparent Pricing That Works for Dealers
            </h2>
            <p className="text-lg sm:text-xl text-[#008CFF] font-semibold">
              Your success should never increase your costs.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {pricingData.map((p) => (
              <Card
                key={p.priceId}
                className={cn(
                  "relative flex flex-col justify-between rounded-[16px] p-6 shadow-md transition-all hover:shadow-xl",
                  p.active
                    ? "bg-[#008CFF] text-white"
                    : "bg-white dark:bg-card border border-gray-100 dark:border-border"
                )}
              >
                {/* Popular Badge */}
                {p.active && (
                  <div className="absolute right-[14px] top-[14px] rounded-[5px] bg-white/10 px-2.5 py-0.5">
                    <span className="font-satoshi text-sm font-medium text-white">
                      Popular
                    </span>
                  </div>
                )}

                {/* Top Section */}
                <div className="space-y-5">
                  {/* Icon and Title */}
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "flex h-[56px] w-[56px] items-center justify-center rounded-xl",
                        p.active ? "bg-white/25" : "bg-[#008CFF]/10"
                      )}
                    >
                      <CarIcon inverted={p.active} />
                    </div>
                    <div>
                      <p
                        className={cn(
                          "font-satoshi text-sm font-medium leading-5 tracking-[-0.2px]",
                          p.active ? "text-[#E5E7EB]" : "text-[#737373]"
                        )}
                      >
                        {p.subtitle}
                      </p>
                      <p
                        className={cn(
                          "font-satoshi text-lg font-bold leading-6 tracking-[-0.3px]",
                          p.active ? "text-white" : "text-[#424242] dark:text-foreground"
                        )}
                      >
                        {p.nickname}
                      </p>
                    </div>
                  </div>

                  {/* Divider */}
                  <hr
                    className={cn(
                      "border-t",
                      p.active ? "border-white/30" : "border-[#E8E8E8] dark:border-border"
                    )}
                  />

                  {/* Pricing */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "font-satoshi text-4xl font-bold leading-[44px] tracking-[-0.5px]",
                          p.active ? "text-white" : "text-black dark:text-white"
                        )}
                      >
                        ${p.unit_amount}
                      </span>
                      <span
                        className={cn(
                          "font-satoshi text-base font-medium leading-6 tracking-[-0.3px]",
                          p.active ? "text-[#E5E7EB]" : "text-[#737373] dark:text-muted-foreground"
                        )}
                      >
                        /monthly
                      </span>
                    </div>
                    <p
                      className={cn(
                        "font-satoshi text-sm font-bold leading-5 tracking-[-0.2px]",
                        p.active ? "text-white" : "text-[#424242] dark:text-foreground"
                      )}
                    >
                      What's included
                    </p>
                  </div>

                  {/* Features */}
                  <div className="space-y-2.5">
                    {p.includes.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <div className="flex-shrink-0">
                          <Check
                            className={cn(
                              "h-4.5 w-4.5",
                              p.active ? "text-white" : "text-[#008CFF]"
                            )}
                            strokeWidth={2.5}
                          />
                        </div>
                        <span
                          className={cn(
                            "font-satoshi text-sm leading-5 tracking-[-0.2px]",
                            p.active ? "text-white" : "text-[#424242] dark:text-foreground"
                          )}
                        >
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Demo Button */}
                <Link
                  href="/demo"
                  className={cn(
                    "mt-5 h-[46px] w-full rounded-[30px] font-satoshi text-sm font-medium leading-5 tracking-[-0.2px] inline-flex items-center justify-center transition-colors",
                    p.active
                      ? "bg-white text-[#424242] hover:bg-white/90"
                      : "bg-[#008CFF] text-white hover:bg-[#0077d9]"
                  )}
                >
                  Request a Demo
                </Link>
              </Card>
            ))}
          </div>

          {/* Bottom Text */}
          <div className="text-center mt-10">
            <p className="text-base text-[#424242] dark:text-[#D1D1D1] mb-2">
              Unlimited listings. Unlimited leads. One predictable price.
            </p>
            <p className="text-sm text-[#424242] dark:text-[#D1D1D1]">
              No contracts. Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      {/* 5. BETTER LEADS SECTION */}
      <section className="bg-[#F7F7F7] dark:bg-background px-3 py-10 sm:px-6.5 sm:py-13 lg:px-32 lg:py-22">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-8 lg:gap-13">
          <div className="w-full lg:w-[70%] flex items-center">
            <Image
              src={
                currentTheme === "dark"
                  ? "/dealer-benefits/dealer-leads-dark.png"
                  : "/dealer-benefits/dealer-leads-light.png"
              }
              alt="Higher quality leads"
              width={2000}
              height={1400}
              quality={100}
              className="w-full h-auto rounded-lg shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_60px_-15px_rgba(255,255,255,0.15)]"
              unoptimized
            />
          </div>

          <div className="w-full lg:w-[45%] flex flex-col items-center lg:items-start text-center lg:text-left justify-center">
            <h2 className="text-2xl sm:text-2xl lg:text-3xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-2">
              Fewer Leads. Better Buyers.
            </h2>

            <p className="text-base sm:text-lg text-[#008CFF] font-semibold mb-4">
              Stop chasing clicks. Start closing customers.
            </p>

            <div className="space-y-2.5 text-[#424242] dark:text-[#D1D1D1]">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Higher buyer intent</h3>
                  <p className="text-xs leading-relaxed">Shoppers see real out-the-door pricing upfront, so they're serious when they contact you</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Less price friction</h3>
                  <p className="text-xs leading-relaxed">No more "what's the real price?" conversations—buyers know exactly what they'll pay</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Faster deals</h3>
                  <p className="text-xs leading-relaxed">Leads are closer to purchase, reducing your sales cycle significantly</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Less wasted follow-up</h3>
                  <p className="text-xs leading-relaxed">Spend time on qualified buyers, not tire-kickers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      <section className="bg-[#008CFF] text-white px-3 py-10 sm:px-6.5 sm:py-13 lg:px-32 lg:py-19">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-13">
          <div className="w-full lg:w-[45%] flex flex-col items-center lg:items-start text-center lg:text-left justify-center">
            <h2 className="text-2xl sm:text-3xl lg:text-3xl font-bold mb-3">
              Communicate on Every Channel, From One Place
            </h2>

            <p className="text-base mb-4">
              No forcing buyers into a single funnel. Meet them where they are.
            </p>

            <div className="grid grid-cols-2 gap-2.5 w-full mb-4">
              {[
                { icon: <MessageSquareText className="w-4 h-4 text-black" fill="white" strokeWidth={2} />, name: "In-app messaging" },
                { icon: <Send className="w-4 h-4 text-black" fill="white" strokeWidth={2} />, name: "SMS / Text" },
                { icon: <Phone className="w-4 h-4 text-black" fill="white" strokeWidth={2} />, name: "Phone calls" },
                { icon: <MessageCircleMore className="w-4 h-4 text-black" fill="white" strokeWidth={2} />, name: "WhatsApp" },
                { icon: <Facebook className="w-4 h-4 text-black" fill="white" strokeWidth={2} />, name: "Facebook Messenger" },
                { icon: <MailOpen className="w-4 h-4 text-black" fill="white" strokeWidth={2} />, name: "Email" }
              ].map((channel, index) => (
                <div key={index} className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5 flex items-center gap-2">
                  <div>{channel.icon}</div>
                  <span className="font-medium text-xs text-white">{channel.name}</span>
                </div>
              ))}
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 w-full">
              <h3 className="text-base font-semibold mb-2">Dealer Value</h3>
              <ul className="space-y-1.5 text-xs">
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span>All conversations logged in one unified inbox</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span>Faster responses = higher close rates</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span>Never miss a lead, regardless of channel</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="w-full lg:w-[75%] flex items-center">
            <Image
              src={
                currentTheme === "dark"
                  ? "/dealer-benefits/messaging-dark.png"
                  : "/dealer-benefits/messaging-light.png"
              }
              alt="Unified messaging inbox"
              width={2000}
              height={1400}
              quality={100}
              className="w-full h-auto rounded-lg shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] dark:shadow-[0_20px_60px_-15px_rgba(255,255,255,0.2)]"
              unoptimized
            />
          </div>
        </div>
      </section>


      <section className="bg-white dark:bg-[#282828] px-3 py-10 sm:px-6.5 sm:py-13 lg:px-32 lg:py-22">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-8 lg:gap-13">
          <div className="w-full lg:w-[75%] flex items-center">
            <Image
              src={
                currentTheme === "dark"
                  ? "/dealer-benefits/dc-integration-dark.png"
                  : "/dealer-benefits/dc-integration-light.png"
              }
              alt="DealerCenter integration"
              width={2000}
              height={1400}
              quality={100}
              className="w-full h-auto rounded-lg shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_60px_-15px_rgba(255,255,255,0.15)]"
              unoptimized
            />
          </div>

          <div className="w-full lg:w-[45%] flex flex-col items-center lg:items-start text-center lg:text-left justify-center">
            <button className="primary mb-3 text-xs px-3 py-1.5">
              <LinkIcon className="w-3.5 h-3.5 mr-1.5" /> INTEGRATION
            </button>

            <h2 className="text-2xl sm:text-3xl lg:text-3xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-2">
              Built to Fit Your Existing Workflow
            </h2>

            <p className="text-base sm:text-lg text-[#008CFF] font-semibold mb-4">
              No need to change how you run your dealership.
            </p>

            <div className="space-y-2.5 text-[#424242] dark:text-[#D1D1D1] w-full">
              <div className="flex items-start gap-2.5 group">
                <div className="flex-shrink-0 w-8 h-8 bg-[#008CFF]/10 dark:bg-[#008CFF]/20 rounded-lg flex items-center justify-center group-hover:bg-[#008CFF]/20 dark:group-hover:bg-[#008CFF]/30 transition-colors">
                  <Check className="w-4 h-4 text-[#008CFF]" strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Native DealerCenter integration</h3>
                  <p className="text-xs leading-relaxed">Seamlessly connect your existing DealerCenter account</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 group">
                <div className="flex-shrink-0 w-8 h-8 bg-[#008CFF]/10 dark:bg-[#008CFF]/20 rounded-lg flex items-center justify-center group-hover:bg-[#008CFF]/20 dark:group-hover:bg-[#008CFF]/30 transition-colors">
                  <Check className="w-4 h-4 text-[#008CFF]" strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Sync inventory automatically</h3>
                  <p className="text-xs leading-relaxed">Your listings update in real-time without manual work</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 group">
                <div className="flex-shrink-0 w-8 h-8 bg-[#008CFF]/10 dark:bg-[#008CFF]/20 rounded-lg flex items-center justify-center group-hover:bg-[#008CFF]/20 dark:group-hover:bg-[#008CFF]/30 transition-colors">
                  <Check className="w-4 h-4 text-[#008CFF]" strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Reduce duplicate data entry</h3>
                  <p className="text-xs leading-relaxed">Manage inventory in one place, publish everywhere</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 group">
                <div className="flex-shrink-0 w-8 h-8 bg-[#008CFF]/10 dark:bg-[#008CFF]/20 rounded-lg flex items-center justify-center group-hover:bg-[#008CFF]/20 dark:group-hover:bg-[#008CFF]/30 transition-colors">
                  <Check className="w-4 h-4 text-[#008CFF]" strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[#070708] dark:text-[#FFFFFF] mb-0.5 text-sm">Faster setup, less friction</h3>
                  <p className="text-xs leading-relaxed">Get up and running in minutes, not days</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* 8. AI PRICING SECTION */}
      <section className="bg-[#F7F7F7] dark:bg-background px-3 py-10 sm:px-6.5 sm:py-13 lg:px-32 lg:py-22">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-8 lg:gap-13">
          <div className="w-full lg:w-[45%] flex flex-col items-center lg:items-start text-center lg:text-left justify-center">
            <button className="primary mb-3 text-xs px-3 py-1.5">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> AI INTELLIGENCE
            </button>

            <h2 className="text-2xl sm:text-3xl lg:text-3xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-2">
              Smarter Pricing. Real Market Insights.
            </h2>

            <p className="text-base sm:text-lg text-[#008CFF] font-semibold mb-3">
              Price vehicles to move—without guessing
            </p>

            <p className="text-sm text-[#424242] dark:text-[#D1D1D1] mb-4 leading-relaxed">
              Our AI-powered pricing engine analyzes market data in real-time to give you competitive, data-driven pricing recommendations.
            </p>

            <div className="space-y-2 w-full">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                </div>
                <div className="text-xs leading-relaxed">
                  <span className="font-semibold text-[#070708] dark:text-[#FFFFFF]">AI pricing analytics:</span>
                  <span className="text-[#424242] dark:text-[#D1D1D1]"> Get instant price recommendations based on market conditions</span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                </div>
                <div className="text-xs leading-relaxed">
                  <span className="font-semibold text-[#070708] dark:text-[#FFFFFF]">Local market comparisons:</span>
                  <span className="text-[#424242] dark:text-[#D1D1D1]"> See how your pricing stacks up against local competitors</span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                </div>
                <div className="text-xs leading-relaxed">
                  <span className="font-semibold text-[#070708] dark:text-[#FFFFFF]">Demand-aware recommendations:</span>
                  <span className="text-[#424242] dark:text-[#D1D1D1]"> Price based on actual buyer demand, not guesswork</span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-[#008CFF] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                </div>
                <div className="text-xs leading-relaxed">
                  <span className="font-semibold text-[#070708] dark:text-[#FFFFFF]">Competitive positioning:</span>
                  <span className="text-[#424242] dark:text-[#D1D1D1]"> Stay competitive in real-time</span>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-gradient-to-br from-[#008CFF]/5 to-[#008CFF]/10 dark:from-[#008CFF]/10 dark:to-[#008CFF]/20 p-3.5 rounded-lg border-l-4 border-[#008CFF] w-full">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-7 h-7 bg-[#008CFF] rounded-lg flex items-center justify-center mt-0.5">
                  <TrendingUp className="w-4 h-4 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#070708] dark:text-[#FFFFFF] mb-1">Dealer Outcome</h3>
                  <p className="text-[#424242] dark:text-[#D1D1D1] font-medium text-xs leading-relaxed">
                    Maximize margin while increasing velocity. Sell faster. Protect profit.
                  </p>
                </div>
              </div>
            </div>

          </div>

          <div className="w-full lg:w-[75%] flex items-center">
            <Image
              src={
                currentTheme === "dark"
                  ? "/dealer-benefits/price-offer-dark.png"
                  : "/dealer-benefits/price-offer-light.png"
              }
              alt="AI pricing analytics"
              width={2000}
              height={1400}
              quality={100}
              className="w-full h-auto rounded-lg shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_60px_-15px_rgba(255,255,255,0.15)]"
              unoptimized
            />
          </div>
        </div>
      </section>


      {/* Remaining sections continue with the same pattern... */}
      {/* 9-11 sections remain the same as before */}

      {/* 9. WHY CHOOSE US - COMPARISON TABLE */}
      <section className="bg-white dark:bg-[#282828] px-3 py-10 sm:px-6.5 sm:py-13 lg:px-32 lg:py-22">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-3">
              Why Dealers Choose OutTheDoor.ai
            </h2>
            <p className="text-lg text-[#424242] dark:text-[#D1D1D1]">
              A platform designed around dealer success
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#F7F7F7] dark:bg-background">
                  <th className="text-left p-3 text-[#070708] dark:text-[#FFFFFF] font-semibold text-sm">Feature</th>
                  <th className="text-left p-3 text-[#008CFF] font-bold text-base">OutTheDoor.ai</th>
                  <th className="text-left p-3 text-[#424242] dark:text-[#D1D1D1] font-semibold text-sm">Traditional Platforms</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: "Pricing Model", us: "Transparent & Clear", them: "Hidden Fees & Opaque" },
                  { feature: "Billing Structure", us: "Flat Monthly Fee", them: "Pay-Per-Lead" },
                  { feature: "Contracts", us: "None - Cancel Anytime", them: "Long-Term Lock-ins" },
                  { feature: "Lead Quality", us: "High-Intent Shoppers", them: "Volume Game / Spam" },
                  { feature: "Messaging", us: "Unified Omnichannel", them: "Outdated Contact Forms" },
                  { feature: "Analytics", us: "Real-Time & Open", them: "Black-Box Reporting" },
                  { feature: "Integration", us: "DealerCenter Native", them: "Limited or None" },
                  { feature: "Support", us: "Dedicated Specialist", them: "Generic Help Desk" }
                ].map((row, index) => (
                  <tr key={index} className="border-t border-[#E9E9E9] dark:border-[#424242]">
                    <td className="p-3 text-[#070708] dark:text-[#FFFFFF] font-medium text-sm">{row.feature}</td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1.5 text-[#008CFF] font-medium text-sm">
                        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        {row.us}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1.5 text-[#424242] dark:text-[#D1D1D1] text-sm">
                        <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        {row.them}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>


      <section className="bg-[#F7F7F7] dark:bg-background px-3 py-10 sm:px-6.5 sm:py-13 lg:px-32 lg:py-22">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl text-[#070708] dark:text-[#FFFFFF] font-bold mb-3">
              Built for Independent & Franchise Dealers
            </h2>
            <p className="text-lg text-[#424242] dark:text-[#D1D1D1]">
              No matter your dealership size, OutTheDoor.ai scales with you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                icon: <Store className="w-8 h-8 text-black" fill="white" strokeWidth={1} />,
                title: "Independent Dealers",
                description: "Tired of lead fees eating into your margins? Get predictable pricing and high-quality leads without the games."
              },
              {
                icon: <Building2 className="w-8 h-8 text-black" fill="white" strokeWidth={1} />,
                title: "High-Volume Dealerships",
                description: "Need predictability at scale? Unlimited listings and leads with one flat fee—no surprises as you grow."
              },
              {
                icon: <Laptop className="w-8 h-8 text-black" fill="white" strokeWidth={1} />,
                title: "Digital-First Dealers",
                description: "Focused on efficiency and modern tools? Get unified messaging, AI pricing, and seamless integrations."
              },
              {
                icon: <BarChart3 className="w-8 h-8 text-black" fill="white" strokeWidth={1} />,
                title: "Data-Driven Teams",
                description: "Value real analytics over black-box reporting? Access transparent insights that drive better decisions."
              }
            ].map((useCase, index) => (
              <div
                key={index}
                className="bg-white dark:bg-[#282828] p-6.5 rounded-lg shadow-md hover:shadow-xl transition-shadow group"
              >
                <div className="w-16 h-16 bg-[#008CFF] rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {useCase.icon}
                </div>
                <h3 className="text-xl font-semibold text-[#070708] dark:text-[#FFFFFF] mb-2.5">
                  {useCase.title}
                </h3>
                <p className="text-[#424242] dark:text-[#D1D1D1] text-base">
                  {useCase.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. FINAL CTA SECTION */}
      <section className="bg-gradient-to-br from-[#008CFF] to-[#0070CC] text-white px-3 py-10 sm:px-6.5 sm:py-13 lg:px-32 lg:py-19">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-5xl font-bold mb-5">
            See How Transparent Car Selling Really Works
          </h2>

          <p className="text-lg sm:text-xl mb-8 opacity-90">
            Join dealers who stopped paying for uncertainty.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6.5">
            <Link
              href="/demo"
              className="inline-flex items-center justify-center px-6.5 py-3 bg-white text-[#008CFF] rounded-3xl font-semibold text-base hover:bg-gray-100 transition-colors shadow-lg"
            >
              Request a Demo
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex items-center justify-center px-6.5 py-3 border-2 border-white text-white rounded-3xl font-semibold text-base hover:bg-white hover:text-[#008CFF] transition-colors"
            >
              Talk to a Dealer Specialist
            </Link>
          </div>

          <p className="text-base font-medium">
            No contracts. No hidden fees. Just better results.
          </p>

          <div className="mt-10 pt-6.5 border-t border-white/20">
            <div className="flex flex-wrap justify-center gap-5 text-xs opacity-75">
              <span>✓ Setup in minutes</span>
              <span>✓ No credit card required</span>
              <span>✓ Cancel anytime</span>
              <span>✓ Dedicated support</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DealersPage;
