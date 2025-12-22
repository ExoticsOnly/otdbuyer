"use client";

import { getIndividualListing } from "./actions";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Share2, Heart, ChevronLeft, ChevronRight, CheckCircle2, Minus, Plus } from "lucide-react";
import ChatbotWidget from "@/components/ChatbotWidget/widget";

import ContactSellerModal from "@/components/FindCar/ContactSellerModal";

import FastPassModalManager from "@/components/FastPass/FastPassModalManager";
import { useSession } from "next-auth/react";

export default function IndividualListingWrapper({ params }: { params: { id: string } }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListing = async () => {
      setLoading(true);
      const response = await getIndividualListing({ id: params?.id });
      if (response?.data) {
        setData(response.data);
      }
      setLoading(false);
    };

    fetchListing();
  }, [params?.id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center mt-20 py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-slate-400">Loading vehicle details...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center mt-20 py-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold dark:text-white">Listing not found</h2>
          <Link href="/find-your-car" className="text-[#008CFF] hover:underline mt-4 inline-block dark:text-blue-400">
            Back to listings
          </Link>
        </div>
      </div>
    );
  }

  return <IndividualListing data={data} />;
}

function IndividualListing({ data }: { data: any }) {
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [showFastPassModal, setShowFastPassModal] = useState(false);


  const overviewData = [
    { label: "Year", value: data?.year || "N/A" },
    { label: "Make", value: data?.make || "N/A" },
    { label: "Model", value: data?.model || "N/A" },
    { label: "Trim", value: data?.trim || "N/A" },
    { label: "Body Style", value: data?.bodyType || "N/A" },
    { label: "Drive Type", value: data?.driveType || "N/A" },
    { label: "Exterior Color", value: data?.exteriorColor || "N/A" },
    { label: "Interior Color", value: data?.interiorColor || "N/A" },
    { label: "Engine", value: data?.engine || "N/A" },
    { label: "Cylinders", value: data?.cylinders || "N/A" },
    { label: "Seats", value: data?.seats || "N/A" },
    { label: "Condition", value: data?.condition || "N/A" },
  ];

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % (data?.images?.length || 1));
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + (data?.images?.length || 1)) % (data?.images?.length || 1));
  };
  return (
    <>
      <div className="min-h-screen bg-[#F9FAFB] overflow-x-hidden dark:bg-background pt-16 sm:mt-20 px-3 sm:px-4 md:px-8 lg:px-20 py-6 sm:py-10 lg:py-20">
        {/* Header with pricing card */}
        <div className="bg-white dark:bg-[#282828] px-4 sm:px-6 lg:px-10 py-4 sm:py-6 lg:py-10 border-b border-[#E8E8E8] dark:border-[#424242] rounded-xl">
          <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              {data?.trim && (
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-[#FFFFFF] truncate">
                  {data?.year} {data?.make} {data?.model}
                </h1>
              )}
            </div>

            {/* OTD Price */}
            <div className="bg-white dark:bg-[#282828] border-none shadow-none">
              <div className="flex flex-col items-start sm:items-end justify-between space-y-1 sm:space-y-2">
                <p className="text-xs sm:text-sm text-gray-600 dark:text-[#B1B1B1] leading-none m-0">
                  OTD Price
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-[#008CFF] dark:text-[#008CFF] leading-none m-0">
                  ${data?.otdPrice?.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="py-6 sm:py-8">
          <div className="grid gap-6 lg:grid-cols-2 max-w-8xl mx-auto">
            {/* Left Column */}
            <div className="space-y-5 sm:space-y-6 min-w-0">
              {/* Main Image */}
              <button
                onClick={() => setShowGalleryModal(true)}
                className="relative w-full aspect-[16/10] sm:aspect-video bg-white dark:bg-background rounded-lg overflow-hidden border border-[#E8E8E8] dark:border-[#424242] hover:opacity-90 transition-opacity cursor-pointer group"
              >
                <Image
                  src={data?.images?.[currentImageIndex] || data?.thumbnailS3 || "/placeholder.jpg"}
                  alt={`${data?.year} ${data?.make} ${data?.model}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                  priority
                />
              </button>

              {/* Thumbnails */}
              {data?.images && data.images.length > 1 && (
                <div className="flex gap-2 sm:gap-4 items-center w-full min-w-0">
                  <button
                    onClick={handlePrevImage}
                    className="hidden sm:inline-flex p-2 border border-[#BBBEC9] dark:border-[#4B4B4B] rounded-none hover:bg-gray-50 dark:hover:bg-background transition-colors flex-shrink-0"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-[#D1D1D1]" />
                  </button>

                  {/* KEY FIX: min-w-0 so this flex child can shrink instead of forcing page overflow */}
                  <div className="flex gap-2 sm:gap-3 flex-1 min-w-0 overflow-x-auto pb-1">
                    {data?.images?.slice(0, 10).map((img: string, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`relative flex-shrink-0 w-20 h-16 sm:w-28 sm:h-20 md:w-32 md:h-24
  overflow-hidden rounded-none p-0 m-0 leading-none text-[0px]
  border-0 bg-transparent
  ${idx === currentImageIndex
                            ? "ring-2 ring-[#008CFF] dark:ring-[#008CFF]"
                            : "ring-2 ring-[#E8E8E8] dark:ring-[#424242] hover:ring-[#008CFF] dark:hover:ring-[#008CFF]"
                          }`}
                        aria-label={`View image ${idx + 1}`}
                      >
                        <Image
                          src={img}
                          alt={`View ${idx + 1}`}
                          fill
                          sizes="(max-width: 640px) 80px, (max-width: 768px) 112px, 128px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleNextImage}
                    className="hidden sm:inline-flex p-2 border border-[#BBBEC9] dark:border-[#4B4B4B] rounded-full hover:bg-gray-50 dark:hover:bg-background transition-colors flex-shrink-0"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600 dark:text-[#D1D1D1]" />
                  </button>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 justify-center">
                <button className="p-2 border border-[#BBBEC9] dark:border-[#4B4B4B] rounded-full hover:bg-gray-50 dark:hover:bg-background transition-colors">
                  <Share2 className="w-5 h-5 text-gray-600 dark:text-[#D1D1D1]" />
                </button>
                <button className="p-2 border border-[#BBBEC9] dark:border-[#4B4B4B] rounded-full hover:bg-gray-50 dark:hover:bg-background transition-colors">
                  <Heart className="w-5 h-5 text-gray-600 dark:text-[#D1D1D1]" />
                </button>
              </div>

              {/* Quick Stats */}
              <div className="bg-white dark:bg-[#282828] rounded-lg p-4 sm:p-3 border border-[#E8E8E8] dark:border-[#424242] min-w-0">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                  <div className="flex flex-col items-center justify-center text-center min-w-0">
                    <p className="text-[11px] sm:text-xs text-gray-500 dark:text-[#7A7A7A] mb-1 uppercase tracking-wide">
                      Mileage
                    </p>
                    <p className="text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-[#FFFFFF]">
                      {data?.mileage?.toLocaleString()} mi
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center text-center min-w-0">
                    <p className="text-[11px] sm:text-xs text-gray-500 dark:text-[#7A7A7A] mb-1 uppercase tracking-wide">
                      Transmission
                    </p>
                    <p className="text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-[#FFFFFF]">
                      {data?.transmission || "Auto"}
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center text-center min-w-0">
                    <p className="text-[11px] sm:text-xs text-gray-500 dark:text-[#7A7A7A] mb-1 uppercase tracking-wide">
                      Fuel
                    </p>
                    <p className="text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-[#FFFFFF]">
                      {data?.fuelType || "Gasoline"}
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center text-center min-w-0">
                    <p className="text-[11px] sm:text-xs text-gray-500 dark:text-[#7A7A7A] mb-1 uppercase tracking-wide">
                      Drive
                    </p>
                    <p className="text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-[#FFFFFF]">
                      {data?.driveType || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Vehicle Overview */}
              <div className="bg-white dark:bg-[#282828] rounded-lg border border-[#E8E8E8] dark:border-[#424242] p-4 sm:p-6 min-w-0">
                <Accordion type="single" collapsible defaultValue="overview" className="w-full">
                  <AccordionItem value="overview" className="border-0">
                    <AccordionTrigger className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-[#FFFFFF] hover:no-underline py-0 mb-4">
                      Vehicle Overview
                    </AccordionTrigger>

                    <AccordionContent className="pt-4">
                      <div className="space-y-3">
                        {overviewData.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start justify-between gap-4 pb-2 border-b border-[#E8E8E8] dark:border-[#424242] last:border-0 min-w-0"
                          >
                            <span className="text-sm text-gray-600 dark:text-[#B1B1B1] flex-1 min-w-0 pr-2">
                              {item.label}
                            </span>
                            <span className="text-sm font-semibold text-gray-900 dark:text-[#FFFFFF] text-right max-w-[60%] break-words">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {data?.features && data.features.length > 0 && (
                    <AccordionItem
                      value="features"
                      className="border-0 mt-4 pt-4 border-t border-[#E8E8E8] dark:border-[#424242]"
                    >
                      <AccordionTrigger className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-[#FFFFFF] hover:no-underline py-0 mb-4">
                        All Features ({data.features.length})
                      </AccordionTrigger>
                      <AccordionContent className="pt-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                          {data.features.map((feature: string, idx: number) => (
                            <div key={idx} className="flex items-start gap-2 min-w-0">
                              <CheckCircle2 className="w-4 h-4 text-[#008CFF] dark:text-[#008CFF] flex-shrink-0 mt-[2px]" />
                              <span className="text-sm text-gray-700 dark:text-[#D1D1D1] break-words min-w-0">
                                {feature}
                              </span>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}

                  {data?.safetyFeatures && data.safetyFeatures.length > 0 && (
                    <AccordionItem
                      value="safety"
                      className="border-0 mt-4 pt-4 border-t border-[#E8E8E8] dark:border-[#424242]"
                    >
                      <AccordionTrigger className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-[#FFFFFF] hover:no-underline py-0 mb-4">
                        Safety Features ({data.safetyFeatures.length})
                      </AccordionTrigger>
                      <AccordionContent className="pt-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                          {data.safetyFeatures.map((feature: string, idx: number) => (
                            <div key={idx} className="flex items-start gap-2 min-w-0">
                              <CheckCircle2 className="w-4 h-4 text-[#008CFF] dark:text-[#008CFF] flex-shrink-0 mt-[2px]" />
                              <span className="text-sm text-gray-700 dark:text-[#D1D1D1] break-words min-w-0">
                                {feature}
                              </span>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-5 sm:space-y-6 min-w-0">
              {/* Price Breakdown */}
              <Card className="border border-[#E8E8E8] dark:border-[#424242] bg-white dark:bg-[#282828]">
                <CardContent className="p-4 sm:p-6 lg:p-8">
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-[#FFFFFF] mb-6">
                    OutTheDoor Price Breakdown
                  </h3>

                  <div className="space-y-4">
                    <div className="bg-[#F4F4F5] dark:bg-background rounded p-3 flex justify-between gap-4">
                      <span className="font-bold text-gray-900 dark:text-[#FFFFFF]">Listing Price</span>
                      <span className="font-bold text-gray-900 dark:text-[#FFFFFF]">
                        ${data?.listingPrice?.toLocaleString()}
                      </span>
                    </div>

                    <div className="p-3 flex justify-between gap-4">
                      <span className="text-gray-900 dark:text-[#D1D1D1]">Taxes</span>
                      <span className="text-gray-900 dark:text-[#D1D1D1]">
                        ${data?.taxes?.toLocaleString() || "0"}
                      </span>
                    </div>

                    <div className="p-3 flex justify-between gap-4 border-b border-[#E8E8E8] dark:border-[#424242]">
                      <span className="text-gray-900 dark:text-[#D1D1D1]">Registration and Title Fees</span>
                      <span className="text-gray-900 dark:text-[#D1D1D1]">
                        ${data?.registrationFees?.toLocaleString() || "0"}
                      </span>
                    </div>

                    <div className="p-3 flex justify-between gap-4">
                      <span className="text-gray-900 dark:text-[#D1D1D1]">Dealer Fees</span>
                      <span className="text-gray-900 dark:text-[#D1D1D1]">
                        ${data?.dealerFees?.toLocaleString() || "0"}
                      </span>
                    </div>

                    <div className="bg-[#F4F4F5] dark:bg-background rounded p-3 flex justify-between gap-4 mt-6">
                      <span className="font-bold text-gray-900 dark:text-[#FFFFFF]">OutTheDoor Price</span>
                      <span className="font-bold text-[#008CFF] dark:text-[#008CFF] text-lg">
                        ${data?.otdPrice?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Dealer Contact */}
              <Card className="border border-[#E8E8E8] dark:border-[#424242] bg-white dark:bg-[#282828] rounded-xl">
                <CardContent className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-4 sm:p-6 gap-4">
                  <div className="flex flex-col items-start gap-2 min-w-0">
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-medium text-[#292929] dark:text-[#FFFFFF] leading-[30px] tracking-[-0.5px] truncate w-full">
                      {data?.dealerName || "Toyota of Orlando"}
                    </h3>
                    <p className="text-sm sm:text-base font-normal text-[#64748B] dark:text-[#B1B1B1] leading-6 tracking-[-0.2px] break-words">
                      {data?.dealerAddress || "N. Example St. 1234 Denver, Colorado"}
                    </p>
                  </div>

                  <div className="flex flex-col items-stretch sm:items-end gap-3 w-full sm:w-auto">
                    <div className="flex flex-wrap justify-start sm:justify-end gap-3">
                      <a
                        href={`mailto:${data?.dealerEmail || ""}`}
                        className="w-11 h-11 flex items-center justify-center hover:opacity-80 transition-opacity"
                        title={data?.dealerEmail ? `Email ${data?.dealerEmail}` : "No email available"}
                      >
                        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M34.375 11.6875H9.625C9.07799 11.6875 8.55339 11.9048 8.16659 12.2916C7.7798 12.6784 7.5625 13.203 7.5625 13.75V30.25C7.5625 30.797 7.7798 31.3216 8.16659 31.7084C8.55339 32.0952 9.07799 32.3125 9.625 32.3125H34.375C34.922 32.3125 35.4466 32.0952 35.8334 31.7084C36.2202 31.3216 36.4375 30.797 36.4375 30.25V13.75C36.4375 13.203 36.2202 12.6784 35.8334 12.2916C35.4466 11.9048 34.922 11.6875 34.375 11.6875ZM34.375 17.875L22 24.0625L9.625 17.875V13.75L22 19.9375L34.375 13.75V17.875Z"
                            fill="#42A5F5"
                          />
                        </svg>
                      </a>

                      <a
                        href={`sms:${data?.dealerPhone || ""}`}
                        className="w-11 h-11 rounded-[11px] flex items-center justify-center hover:opacity-80 transition-opacity"
                        title={data?.dealerPhone ? `SMS ${data?.dealerPhone}` : "No phone available"}
                      >
                        <Image
                          src="/images/individual_listings/message.svg"
                          alt="SMS Icon"
                          width={38}
                          height={38}
                          className="w-[33px] h-[33px]"
                        />
                      </a>

                      <a
                        href={`tel:${data?.dealerPhone || ""}`}
                        className="w-11 h-11 rounded-[11px] flex items-center justify-center hover:opacity-80 transition-opacity"
                        title={data?.dealerPhone ? `Call ${data?.dealerPhone}` : "No phone available"}
                      >
                        <Image
                          src="/images/individual_listings/phone.svg"
                          alt="Phone Icon"
                          width={33}
                          height={33}
                          className="w-[33px] h-[33px]"
                        />
                      </a>

                      {data?.facebookPageId && (
                        <a
                          href={`https://m.me/${data.facebookPageId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-11 h-11 rounded-[11px] flex items-center justify-center hover:opacity-80 transition-opacity"
                          title="Chat on Messenger"
                        >
                          <Image
                            src="/images/individual_listings/messenger.svg"
                            alt="Messenger Icon"
                            width={33}
                            height={33}
                            className="w-[33px] h-[33px]"
                          />
                        </a>
                      )}

                      {data?.whatsappBusinessNumber && (
                        <a
                          href={`https://wa.me/${data.whatsappBusinessNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-11 h-11 rounded-[11px] flex items-center justify-center hover:opacity-80 transition-opacity"
                          title="Chat on WhatsApp"
                        >
                          <Image
                            src="/images/individual_listings/whatsapp.svg"
                            alt="WhatsApp Icon"
                            width={30}
                            height={30}
                            className="w-[33px] h-[33px]"
                          />
                        </a>
                      )}
                    </div>

                    <button
                      onClick={() => setIsContactModalOpen(true)}
                      className="w-full sm:w-[220px] h-12 px-6 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] flex items-center justify-center transition-colors"
                    >
                      <span className="text-base font-medium leading-6 tracking-[-0.2px]">Connect</span>
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Fast Pass CTA */}
              <Card className="border-none bg-white dark:bg-[#282828] rounded-xl">
                <CardContent className="p-4 sm:p-6 lg:p-8 flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    <h3
                      className="text-xl sm:text-2xl font-medium text-[#292929] dark:text-[#FFFFFF]"
                      style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "-0.5px", lineHeight: "30px" }}
                    >
                      Simplify your car-buying journey.
                    </h3>

                    <p
                      className="text-base sm:text-lg font-medium text-[#64748B] dark:text-[#B1B1B1]"
                      style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "-0.2px", lineHeight: "28px" }}
                    >
                      With Fast Pass, you can
                    </p>
                  </div>

                  <ul className="flex flex-col gap-4">
                    {[
                      "Save time with pre-filled paperwork.",
                      "Skip the sales pitch and hassle.",
                      "Enjoy a stress-free, transparent process.",
                    ].map((text) => (
                      <li key={text} className="flex items-start gap-2">
                        <svg width="15" height="24" viewBox="0 0 15 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M14.7596 15.1174C14.7596 13.9472 14.5535 12.8676 14.1332 11.8787C13.7129 10.8897 13.1278 10.0327 12.3779 9.29924C11.6197 8.56579 10.7297 7.99716 9.69136 7.60159C8.66124 7.19778 7.54047 7 6.33729 7H3.14805H2.08496H0V9.64536C1.92014 10.181 2.98323 11.4584 4.81272 13.4609L10.5237 14.9278C10.7215 14.9608 10.911 15.0102 11.0923 15.0762L11.1418 15.0844C12.0318 15.4223 12.7405 16.1393 13.0537 17.0622L13.7542 19.1472C13.8942 18.8917 14.0179 18.6363 14.1332 18.3643C14.5535 17.3754 14.7596 16.2876 14.7596 15.1174Z"
                            fill="#008CFF"
                          />
                          <path
                            d="M7.52399 21.0175C7.52399 18.8913 5.80163 17.1689 3.67547 17.1689C3.09036 17.1689 2.53821 17.3008 2.052 17.5315C0.749927 18.1496 0 19.5341 0 20.9763V23.259H2.15089H2.54646C1.60699 22.7811 1.0054 21.7509 1.19494 20.5972C1.368 19.5753 2.19209 18.7265 3.21397 18.5452C4.80448 18.265 6.1972 19.4847 6.1972 21.0257C6.1972 22.0064 5.62857 22.847 4.81272 23.2673H6.38674C7.57344 23.2673 8.67772 23.0695 9.70784 22.6657C10.705 22.2784 11.5703 21.7262 12.3037 21.0257H7.52399V21.0175Z"
                            fill="#008CFF"
                          />
                        </svg>

                        <span
                          className="text-base sm:text-lg font-medium text-[#424242] dark:text-[#D1D1D1] flex-1"
                          style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "-0.2px", lineHeight: "28px" }}
                        >
                          {text}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p
                    className="text-base sm:text-lg font-medium text-[#64748B] dark:text-[#B1B1B1]"
                    style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "-0.2px", lineHeight: "28px" }}
                  >
                    No obligations. Just convenience.
                  </p>

                  <Button
                    onClick={() => setShowFastPassModal(true)}
                    className="w-full sm:w-[220px] h-12 bg-[#008CFF] hover:bg-[#0078DD] text-white rounded-[30px] font-medium text-base px-6 flex items-center justify-center gap-2"
                    style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "-0.2px", lineHeight: "24px" }}
                  >
                    <span>Get Started</span>
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M7.29167 0C6.94649 0 6.66667 0.279822 6.66667 0.625C6.66667 0.970178 6.94649 1.25 7.29167 1.25C10.6284 1.25 13.3333 3.95495 13.3333 7.29167C13.3333 10.6284 10.6284 13.3333 7.29167 13.3333C6.94649 13.3333 6.66667 13.6132 6.66667 13.9583C6.66667 14.3035 6.94649 14.5833 7.29167 14.5833C11.3187 14.5833 14.5833 11.3187 14.5833 7.29167C14.5833 3.26459 11.3187 0 7.29167 0Z"
                        fill="white"
                      />
                      <path
                        d="M6.01639 5.23361C5.77231 4.98953 5.77231 4.5938 6.01639 4.34972C6.26047 4.10565 6.6562 4.10565 6.90028 4.34972L9.40027 6.84972C9.64435 7.0938 9.64435 7.48953 9.40027 7.73361L6.90028 10.2336C6.6562 10.4777 6.26047 10.4777 6.01639 10.2336C5.77231 9.98953 5.77231 9.5938 6.01639 9.34972L7.44945 7.91667H0.625C0.279822 7.91667 0 7.63684 0 7.29167C0 6.94649 0.279822 6.66667 0.625 6.66667H7.44945L6.01639 5.23361Z"
                        fill="white"
                      />
                    </svg>
                  </Button>

                  <div className="w-full h-48 sm:h-56 md:h-64 bg-[#F9FAFB] dark:bg-background rounded-xl flex items-center justify-center relative overflow-hidden">
                    <Image
                      src="/images/individual_listings/car-rental-panel-1.svg"
                      alt="Car buying illustration"
                      width={617}
                      height={256}
                      className="object-contain"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Finance Section */}
          <div className="mt-10 sm:mt-12 max-w-8xl mx-auto">
            <FinanceSection listingPrice={data?.listingPrice} otdPrice={data?.otdPrice} data={data} />
          </div>
        </div>
      </div>

      {/* Image Gallery Modal */}
      {data?.images && data.images.length > 0 && (
        <Dialog open={showGalleryModal} onOpenChange={setShowGalleryModal}>
          <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-5xl lg:max-w-7xl bg-white dark:bg-[#282828] border-none p-0">
            <div className="relative w-full aspect-[16/10] sm:aspect-video bg-gray-100 dark:bg-background flex items-center justify-center">
              <Image
                src={data?.images?.[currentImageIndex] || "/placeholder.jpg"}
                alt={`${data?.year} ${data?.make} ${data?.model}`}
                fill
                className="object-cover"
                priority
                key={currentImageIndex}
              />

              <button
                onClick={handlePrevImage}
                className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 hover:bg-white dark:bg-background/90 dark:hover:bg-background flex items-center justify-center transition-all shadow-xl border-2 border-gray-200 dark:border-[#424242] p-2"
                aria-label="Previous image"
              >
                <ChevronLeft width={22} height={22} strokeWidth={2.5} />
              </button>

              <button
                onClick={handleNextImage}
                className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 hover:bg-white dark:bg-background/90 dark:hover:bg-background flex items-center justify-center transition-all shadow-xl border-2 border-gray-200 dark:border-[#424242] p-2"
                aria-label="Next image"
              >
                <ChevronRight width={22} height={22} strokeWidth={2.5} />
              </button>

              <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 dark:bg-[#282828]/90 bg-gray-700/80 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold">
                {currentImageIndex + 1} / {data?.images?.length}
              </div>
            </div>

            <div className="bg-white dark:bg-[#282828] border-t border-[#E8E8E8] dark:border-[#424242] p-3 sm:p-4 overflow-x-auto">
              <div className="flex gap-2 sm:gap-3">
                {data?.images?.map((src: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`flex-shrink-0 w-20 h-16 sm:w-24 sm:h-20 rounded-none border-2 overflow-hidden transition-all ${idx === currentImageIndex
                        ? "border-[#008CFF] dark:border-[#008CFF] ring-2 ring-[#008CFF] dark:ring-[#008CFF]"
                        : "border-[#E8E8E8] dark:border-[#424242] hover:border-[#008CFF] dark:hover:border-[#008CFF]"
                      }`}
                    aria-label={`Select image ${idx + 1}`}
                  >
                    <Image
                      src={src}
                      alt={`Thumbnail ${idx + 1}`}
                      width={96}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <ChatbotWidget listing={data} onConnectClick={() => setIsContactModalOpen(true)} />

      <ContactSellerModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        dealerName={data?.dealerName}
        listingId={data?.id}
      />

      <FastPassModalManager
        isOpen={showFastPassModal}
        onClose={() => setShowFastPassModal(false)}
        vehicleData={{
          year: data?.year?.toString() || "2018",
          make: data?.make || "Hyundai",
          model: data?.model || "Elantra",
          trim: data?.trim || "Limited 2.0L Sedan",
          engine: data?.engine || "2.0L I4",
          image: data?.thumbnail || data?.images?.[0] || "",
        }}
        listingId={data?.id}
      />
    </>
  );


}

// Finance Section Component with Tabs
function FinanceSection({
  listingPrice,
  otdPrice,
  data,
}: {
  listingPrice: number;
  otdPrice: number;
  data: any;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 items-start lg:grid-cols-[500px_1fr]">
      {/* Calculate Your Payment - Left Side */}
      <CalculatorTab listingPrice={listingPrice} otdPrice={otdPrice} />

      {/* OutTheDoor Payment Breakdown - Right Side */}
      <PaymentBreakdownTab data={data} />
    </div>
  );
}

function CalculatorTab({
  listingPrice,
  otdPrice,
}: {
  listingPrice: number;
  otdPrice: number;
}) {
  const [downPaymentPercent, setDownPaymentPercent] = useState(15);
  const [creditScore, setCreditScore] = useState("good");
  const [loanTerm, setLoanTerm] = useState(60);

  const downPayment = (otdPrice * downPaymentPercent) / 100;
  const loanAmount = Math.max(0, otdPrice - downPayment);

  const getAPR = (score: string) => {
    const aprMap: Record<string, number> = {
      excellent: 4.5,
      good: 5.5,
      fair: 7.5,
      rebuilding: 10.5,
    };
    return aprMap[score] ?? 5.5;
  };

  const apr = getAPR(creditScore);
  const monthlyRate = apr / 100 / 12;

  const monthlyPayment =
    monthlyRate === 0
      ? loanAmount / Math.max(1, loanTerm)
      : (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, loanTerm))) /
      (Math.pow(1 + monthlyRate, loanTerm) - 1);

  return (
    <div className="flex flex-col items-start gap-6 w-full bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-xl p-4 sm:p-6 lg:p-8 lg:max-w-[500px]">
      <div className="flex flex-col items-start gap-6 w-full">
        <h3
          className="text-xl sm:text-2xl font-medium text-[#292929] dark:text-[#FFFFFF]"
          style={{
            fontFamily: "Satoshi, sans-serif",
            letterSpacing: "-0.5px",
            lineHeight: "30px",
          }}
        >
          Calculate Your Payment
        </h3>

        {/* Down Payment */}
        <div className="flex flex-col items-start gap-3 w-full">
          <div className="flex items-center justify-between w-full gap-3">
            <label
              className="text-sm sm:text-base font-medium text-[#424242] dark:text-[#D1D1D1]"
              style={{
                fontFamily: "Satoshi, sans-serif",
                letterSpacing: "-0.2px",
                lineHeight: "24px",
              }}
            >
              Down Payment ({downPaymentPercent}%)
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDownPaymentPercent((p) => Math.max(0, p - 1))}
                className="h-8 w-8 rounded-md border border-[#E2E2E2] dark:border-[#4B4B4B] bg-white dark:bg-background flex items-center justify-center"
                aria-label="Decrease down payment percent"
              >
                <Minus className="w-4 h-4 text-[#737373]" />
              </button>

              <button
                type="button"
                onClick={() => setDownPaymentPercent((p) => Math.min(50, p + 1))}
                className="h-8 w-8 rounded-md border border-[#E2E2E2] dark:border-[#4B4B4B] bg-white dark:bg-background flex items-center justify-center"
                aria-label="Increase down payment percent"
              >
                <Plus className="w-4 h-4 text-[#737373]" />
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={50}
            step={1}
            value={downPaymentPercent}
            onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
            className="w-full"
            aria-label="Down payment percent"
          />

          <input
            type="text"
            value={`$${downPayment.toFixed(0)}`}
            readOnly
            className="flex items-center w-full h-[46px] px-[18px] sm:px-[22px] py-3 bg-white dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg text-base text-background dark:text-[#FFFFFF]"
            style={{
              fontFamily: "Satoshi, sans-serif",
              letterSpacing: "-0.16px",
              lineHeight: "24px",
            }}
          />
        </div>

        {/* Total */}
        <div className="flex justify-between items-start w-full gap-4">
          <span
            className="text-base sm:text-xl font-normal text-[#424242] dark:text-[#D1D1D1]"
            style={{
              fontFamily: "Satoshi, sans-serif",
              letterSpacing: "-0.3px",
              lineHeight: "28px",
            }}
          >
            Total
          </span>
          <span
            className="text-xl sm:text-2xl font-medium text-[#424242] dark:text-[#FFFFFF]"
            style={{
              fontFamily: "Satoshi, sans-serif",
              letterSpacing: "-0.5px",
              lineHeight: "30px",
            }}
          >
            ${Number.isFinite(monthlyPayment) ? monthlyPayment.toFixed(2) : "0.00"}
          </span>
        </div>

        {/* Credit Score */}
        <div className="flex flex-col items-start gap-4 w-full">
          <label
            className="text-sm sm:text-base font-medium text-[#424242] dark:text-[#D1D1D1]"
            style={{
              fontFamily: "Satoshi, sans-serif",
              letterSpacing: "-0.2px",
              lineHeight: "24px",
            }}
          >
            Credit Score
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
            {[
              { label: "Rebuilding", value: "rebuilding", range: "<640" },
              { label: "Fair", value: "fair", range: "641-699" },
              { label: "Good", value: "good", range: "700-749" },
              { label: "Excellent", value: "excellent", range: "750-850" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setCreditScore(option.value)}
                className={`flex flex-col justify-center items-center h-[76px] sm:h-[80px] transition-all ${creditScore === option.value
                    ? "bg-[#008CFF] border-none text-white"
                    : "bg-[#F4F4F5] dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] text-[#424242] dark:text-[#D1D1D1]"
                  }`}
              >
                <div className="flex flex-col items-center p-0">
                  <span
                    className="text-xs font-bold"
                    style={{ fontFamily: "Satoshi, sans-serif", lineHeight: "18px" }}
                  >
                    {option.label}
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{
                      fontFamily: "Satoshi, sans-serif",
                      letterSpacing: "-0.1px",
                      lineHeight: "18px",
                    }}
                  >
                    {option.range}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Loan Term */}
        <div className="flex flex-col items-start gap-4 w-full">
          <div className="flex justify-between items-center w-full">
            <label
              className="text-sm sm:text-base font-medium text-[#424242] dark:text-[#D1D1D1]"
              style={{
                fontFamily: "Satoshi, sans-serif",
                letterSpacing: "-0.2px",
                lineHeight: "24px",
              }}
            >
              Loan Term
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLoanTerm((t) => Math.max(24, t - 12))}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-[#E2E2E2] dark:border-[#4B4B4B] bg-white dark:bg-background"
                aria-label="Decrease loan term"
              >
                <ChevronLeft className="w-4 h-4 text-[#737373]" />
              </button>

              <button
                type="button"
                onClick={() => setLoanTerm((t) => Math.min(84, t + 12))}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-[#E2E2E2] dark:border-[#4B4B4B] bg-white dark:bg-background"
                aria-label="Increase loan term"
              >
                <ChevronRight className="w-4 h-4 text-[#737373]" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full">
            {[48, 60, 72].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setLoanTerm(term)}
                className={`flex justify-center items-center h-[64px] sm:h-[72px] transition-all ${loanTerm === term
                    ? "bg-[#008CFF] border-none text-white"
                    : "bg-[#F4F4F5] dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] text-[#424242] dark:text-[#D1D1D1]"
                  }`}
              >
                <div className="flex flex-col items-center">
                  <span
                    className="text-xs font-bold"
                    style={{ fontFamily: "Satoshi, sans-serif", lineHeight: "18px" }}
                  >
                    {term}
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{
                      fontFamily: "Satoshi, sans-serif",
                      letterSpacing: "-0.1px",
                      lineHeight: "18px",
                    }}
                  >
                    Months
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* CTA */}
        <Button
          type="button"
          className="flex justify-center items-center w-full h-12 px-6 gap-2 bg-[#008CFF] hover:bg-[#0078DD] text-white rounded-[30px] font-medium text-base"
          style={{
            fontFamily: "Satoshi, sans-serif",
            letterSpacing: "-0.2px",
            lineHeight: "24px",
          }}
        >
          Calculate
        </Button>
      </div>
    </div>

  );
}




function PaymentBreakdownTab({ data }: { data: any }) {
  const { data: session } = useSession();

  const [downPayment, setDownPayment] = useState(2000);
  const [tradeIn, setTradeIn] = useState(3000);
  const [creditScore, setCreditScore] = useState("good");
  const [loanTerm, setLoanTerm] = useState(60);

  const getAPR = (score: string) => {
    const aprMap: Record<string, number> = {
      excellent: 4.5,
      good: 5.5,
      fair: 7.5,
      rebuilding: 10.5,
    };
    return aprMap[score] ?? 5.5;
  };

  const apr = getAPR(creditScore);
  const monthlyRate = apr / 100 / 12;

  const dealerFees =
    data?.dealerFees ??
    // optional: if your session contains company fees
    (session as any)?.user?.company?.fees ??
    0;

  const taxes = data?.taxes ?? 0;
  const registrationFees = data?.registrationFees ?? 0;

  const otdPrice =
    data?.otdPrice ??
    (data?.listingPrice ?? 0) + taxes + registrationFees + (dealerFees ?? 0);

  const safeDownPayment = Math.max(0, downPayment);
  const safeTradeIn = Math.max(0, tradeIn);

  const loanBalance = Math.max(0, (otdPrice || 0) - safeDownPayment - safeTradeIn);

  const monthlyPayment =
    monthlyRate === 0
      ? loanBalance / Math.max(1, loanTerm)
      : (loanBalance * (monthlyRate * Math.pow(1 + monthlyRate, loanTerm))) /
        (Math.pow(1 + monthlyRate, loanTerm) - 1);

  const totalLoanInterest = monthlyPayment * loanTerm - loanBalance;
  const totalFinancedCost = loanBalance + totalLoanInterest;

  const Row = ({
    label,
    value,
    bold = false,
    shaded = false,
  }: {
    label: string;
    value: React.ReactNode;
    bold?: boolean;
    shaded?: boolean;
  }) => (
    <div
      className={[
        "flex items-center justify-between gap-4 px-4",
        shaded ? "py-2 bg-[#F4F4F5] dark:bg-background rounded" : "py-1",
      ].join(" ")}
    >
      <span
        className={`${bold ? "font-bold" : "font-normal"} text-sm sm:text-lg text-[#424242] dark:text-[#D1D1D1]`}
      >
        {label}
      </span>
      <span
        className={`${bold ? "font-bold" : "font-normal"} text-sm sm:text-lg text-[#424242] dark:text-[#D1D1D1]`}
      >
        {value}
      </span>
    </div>
  );

  return (
    <Card className="border border-[#E8E8E8] dark:border-[#424242] bg-white dark:bg-[#282828] rounded-xl">
      <CardContent className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-6">
          <h3
            className="text-xl sm:text-2xl font-medium text-[#292929] dark:text-[#FFFFFF]"
            style={{
              fontFamily: "Satoshi, sans-serif",
              letterSpacing: "-0.5px",
              lineHeight: "30px",
            }}
          >
            OutTheDoor Payment Breakdown
          </h3>

          {/* Quick inputs (used in math) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-[#424242] dark:text-[#D1D1D1]">Trade-In</label>
              <input
                type="number"
                min={0}
                value={tradeIn}
                onChange={(e) => setTradeIn(Number(e.target.value))}
                className="h-11 px-3 rounded-lg bg-white dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] dark:text-[#FFFFFF]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm text-[#424242] dark:text-[#D1D1D1]">Down Payment</label>
              <input
                type="number"
                min={0}
                value={downPayment}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                className="h-11 px-3 rounded-lg bg-white dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] dark:text-[#FFFFFF]"
              />
            </div>
          </div>

          {/* Credit Score + Term (used in math) */}
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Rebuilding", value: "rebuilding" },
                { label: "Fair", value: "fair" },
                { label: "Good", value: "good" },
                { label: "Excellent", value: "excellent" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCreditScore(opt.value)}
                  className={`h-11 rounded-lg border transition-colors ${
                    creditScore === opt.value
                      ? "bg-[#008CFF] text-white border-transparent"
                      : "bg-[#F4F4F5] dark:bg-background text-[#424242] dark:text-[#D1D1D1] border-[#E2E2E2] dark:border-[#4B4B4B]"
                  }`}
                >
                  <span className="text-sm font-medium">{opt.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[48, 60, 72].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setLoanTerm(t)}
                  className={`h-11 rounded-lg border transition-colors ${
                    loanTerm === t
                      ? "bg-[#008CFF] text-white border-transparent"
                      : "bg-[#F4F4F5] dark:bg-background text-[#424242] dark:text-[#D1D1D1] border-[#E2E2E2] dark:border-[#4B4B4B]"
                  }`}
                >
                  <span className="text-sm font-medium">{t} mo</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {/* Section 1 */}
            <div className="flex flex-col gap-2">
              <Row label="Listing Price" value={`$${(data?.listingPrice ?? 0).toLocaleString()}`} bold shaded />
              <Row label="Taxes" value={`$${(taxes ?? 0).toLocaleString()}`} />
              <Row
                label="Registration and Title Fees"
                value={`$${(registrationFees ?? 0).toLocaleString()}`}
              />
              <Row label="Dealer Fees" value={`$${(dealerFees ?? 0).toLocaleString()}`} />
            </div>

            {/* Section 2 */}
            <div className="flex flex-col gap-2">
              <Row label="OutTheDoor Price" value={`$${(otdPrice ?? 0).toLocaleString()}`} bold shaded />
              <Row label="Trade-In" value={`$${safeTradeIn.toLocaleString()}`} />
              <Row label="Down Payment" value={`$${safeDownPayment.toLocaleString()}`} />
            </div>

            {/* Section 3 */}
            <div className="flex flex-col gap-2">
              <Row label="Loan Balance" value={`$${loanBalance.toLocaleString()}`} bold shaded />
              <Row label="Term" value={`${loanTerm} months`} />
              <Row label="APR" value={`${apr}%`} />
              <Row
                label="Total Loan Interest"
                value={`$${Number.isFinite(totalLoanInterest) ? totalLoanInterest.toFixed(2) : "0.00"}`}
              />
            </div>

            {/* Section 4 */}
            <div className="flex flex-col gap-2">
              <Row
                label="OutTheDoor Financed Cost"
                value={`$${Number.isFinite(totalFinancedCost) ? totalFinancedCost.toFixed(2) : "0.00"}`}
                bold
                shaded
              />
              <Row
                label="Estimated Monthly Cost"
                value={`$${Number.isFinite(monthlyPayment) ? monthlyPayment.toFixed(2) : "0.00"}`}
                bold
                shaded
              />
            </div>

            <p
              className="text-sm sm:text-lg font-normal text-[#64748B] dark:text-[#B1B1B1]"
              style={{
                fontFamily: "Satoshi, sans-serif",
                letterSpacing: "-0.2px",
                lineHeight: "28px",
              }}
            >
              Prices are Estimates and may differ at time of purchase
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
