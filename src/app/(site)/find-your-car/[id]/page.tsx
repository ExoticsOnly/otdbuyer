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
import { Share2, Heart, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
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
      <div className="min-h-screen bg-[#F9FAFB] dark:bg-slate-950 mt-20 px-30 py-20">
        {/* Header with pricing card */}
        <div className="bg-white dark:bg-slate-900 px-10 py-10 border-b border-[#E8E8E8] dark:border-slate-800 rounded-xl">
          <div className="flex items-center justify-between max-w-8xl">
            <div>

              {data?.trim && (
                <>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-50">
                    {data?.year} {data?.make} {data?.model}
                  </h1>
                  {/* <p className="text-lg text-gray-600 dark:text-slate-400 mt-0">{data?.trim}</p> */}
                </>
              )}
            </div>

            {/* OTD Price Card */}
            <div className="bg-white dark:bg-slate-900 border-none shadow-none">
              <div className="flex flex-col items-start justify-between pl-4 space-y-2">
                <p className="text-sm text-gray-600 dark:text-slate-400 leading-none m-0">OTD Price</p>
                <p className="text-3xl font-bold text-[#008CFF] dark:text-blue-400 leading-none m-0">
                  ${data?.otdPrice?.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="py-8">
          <div className="grid gap-6 lg:grid-cols-2 max-w-8xl mx-auto">
            {/* Left Column - Images & Details */}
            <div className="space-y-6">
              {/* Main Image - Clickable */}
              <button
                onClick={() => setShowGalleryModal(true)}
                className="relative w-full aspect-video bg-white dark:bg-slate-800 rounded-lg overflow-hidden border border-[#E8E8E8] dark:border-slate-700 hover:opacity-90 transition-opacity cursor-pointer group"
              >
                <Image
                  src={data?.images?.[currentImageIndex] || data?.thumbnailS3 || "/placeholder.jpg"}
                  alt={`${data?.year} ${data?.make} ${data?.model}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                  priority
                />
              </button>

              {/* Thumbnail gallery */}
              {data?.images && data.images.length > 1 && (
                <div className="flex gap-4 items-center">
                  <button
                    onClick={handlePrevImage}
                    className="p-2 border border-[#BBBEC9] dark:border-slate-600 rounded-full hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                  </button>

                  <div className="flex gap-3 flex-1 overflow-x-auto">
                    {data?.images?.slice(0, 6).map((img: string, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`flex-shrink-0 w-32 h-24 rounded-lg border-2 overflow-hidden transition-colors ${idx === currentImageIndex
                          ? "border-[#008CFF] dark:border-blue-400"
                          : "border-[#E8E8E8] dark:border-slate-700 hover:border-[#008CFF] dark:hover:border-blue-400"
                          } bg-white dark:bg-slate-800 cursor-pointer`}
                      >
                        <Image
                          src={img}
                          alt={`View ${idx + 1}`}
                          width={128}
                          height={96}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleNextImage}
                    className="p-2 border border-[#BBBEC9] dark:border-slate-600 rounded-full hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                  </button>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-3 justify-center">
                <button className="p-2 border border-[#BBBEC9] dark:border-slate-600 rounded-full hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                  <Share2 className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                </button>
                <button className="p-2 border border-[#BBBEC9] dark:border-slate-600 rounded-full hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                  <Heart className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                </button>
              </div>

              {/* Quick Stats */}
              <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-[#E8E8E8] dark:border-slate-700">
                <div className="grid grid-cols-4 gap-8">
                  <div className="flex flex-col items-center justify-center text-center">
                    <p className="text-xs text-gray-500 dark:text-slate-500 mb-1 uppercase tracking-wide">Mileage</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-slate-50">{data?.mileage?.toLocaleString()} mi</p>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center">
                    <p className="text-xs text-gray-500 dark:text-slate-500 mb-1 uppercase tracking-wide">Transmission</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-slate-50">{data?.transmission || "Auto"}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center">
                    <p className="text-xs text-gray-500 dark:text-slate-500 mb-1 uppercase tracking-wide">Fuel</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-slate-50">{data?.fuelType || "Gasoline"}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center">
                    <p className="text-xs text-gray-500 dark:text-slate-500 mb-1 uppercase tracking-wide">Drive</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-slate-50">{data?.driveType || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Vehicle Overview Accordion */}
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-[#E8E8E8] dark:border-slate-700 p-6">
                <Accordion type="single" collapsible defaultValue="overview" className="w-full">
                  <AccordionItem value="overview" className="border-0">
                    <AccordionTrigger className="text-xl font-semibold text-gray-900 dark:text-slate-50 hover:no-underline py-0 mb-4">
                      Vehicle Overview
                    </AccordionTrigger>
                    <AccordionContent className="pt-4">
                      <div className="space-y-3">
                        {overviewData.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center pb-2 border-b border-[#E8E8E8] dark:border-slate-700 last:border-0">
                            <span className="text-sm text-gray-600 dark:text-slate-400">{item.label}</span>
                            <span className="text-sm font-semibold text-gray-900 dark:text-slate-50">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* All Features Combined */}
                  {data?.features && data.features.length > 0 && (
                    <AccordionItem value="features" className="border-0 mt-4 pt-4 border-t border-[#E8E8E8] dark:border-slate-700">
                      <AccordionTrigger className="text-xl font-semibold text-gray-900 dark:text-slate-50 hover:no-underline py-0 mb-4">
                        All Features ({data.features.length})
                      </AccordionTrigger>
                      <AccordionContent className="pt-4">
                        <div className="grid grid-cols-2 gap-3">
                          {data.features.map((feature: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-[#008CFF] dark:text-blue-400 flex-shrink-0" />
                              <span className="text-sm text-gray-700 dark:text-slate-300">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}

                  {/* Safety Features */}
                  {data?.safetyFeatures && data.safetyFeatures.length > 0 && (
                    <AccordionItem value="safety" className="border-0 mt-4 pt-4 border-t border-[#E8E8E8] dark:border-slate-700">
                      <AccordionTrigger className="text-xl font-semibold text-gray-900 dark:text-slate-50 hover:no-underline py-0 mb-4">
                        Safety Features ({data.safetyFeatures.length})
                      </AccordionTrigger>
                      <AccordionContent className="pt-4">
                        <div className="grid grid-cols-2 gap-3">
                          {data.safetyFeatures.map((feature: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-[#008CFF] dark:text-blue-400 flex-shrink-0" />
                              <span className="text-sm text-gray-700 dark:text-slate-300">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
              </div>
            </div>

            {/* Right Column - Pricing, Dealer & CTA */}
            <div className="space-y-6">
              {/* Price Breakdown */}
              <Card className="border border-[#E8E8E8] dark:border-slate-700 bg-white dark:bg-slate-900">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 mb-6">OutTheDoor Price Breakdown</h3>

                  <div className="space-y-4">
                    <div className="bg-[#F4F4F5] dark:bg-slate-800 rounded p-3 flex justify-between">
                      <span className="font-bold text-gray-900 dark:text-slate-50">Listing Price</span>
                      <span className="font-bold text-gray-900 dark:text-slate-50">${data?.listingPrice?.toLocaleString()}</span>
                    </div>

                    <div className="p-3 flex justify-between">
                      <span className="text-gray-900 dark:text-slate-300">Taxes</span>
                      <span className="text-gray-900 dark:text-slate-300">${data?.taxes?.toLocaleString() || "0"}</span>
                    </div>

                    <div className="p-3 flex justify-between border-b border-[#E8E8E8] dark:border-slate-700">
                      <span className="text-gray-900 dark:text-slate-300">Registration and Title Fees</span>
                      <span className="text-gray-900 dark:text-slate-300">${data?.registrationFees?.toLocaleString() || "0"}</span>
                    </div>

                    <div className="p-3 flex justify-between">
                      <span className="text-gray-900 dark:text-slate-300">Dealer Fees</span>
                      <span className="text-gray-900 dark:text-slate-300">${data?.dealerFees?.toLocaleString() || "0"}</span>
                    </div>

                    <div className="bg-[#F4F4F5] dark:bg-slate-800 rounded p-3 flex justify-between mt-6">
                      <span className="font-bold text-gray-900 dark:text-slate-50">OutTheDoor Price</span>
                      <span className="font-bold text-[#008CFF] dark:text-blue-400 text-lg">${data?.otdPrice?.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              {/* Dealer Contact */}


              {/* Dealer Contact */}
              <Card className="border border-[#E8E8E8] dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl">
                <CardContent className="flex flex-row justify-between items-center p-6 gap-2.5">
                  {/* Left Section - Dealer Info */}
                  <div className="flex flex-col items-start gap-2">
                    <h3 className="text-2xl font-medium text-[#292929] dark:text-slate-50 leading-[30px] tracking-[-0.5px]">
                      {data?.dealerName || "Toyota of Orlando"}
                    </h3>
                    <p className="text-base font-normal text-[#64748B] dark:text-slate-400 leading-6 tracking-[-0.2px]">
                      {data?.dealerAddress || "N. Example St. 1234 Denver, Colorado"}
                    </p>
                  </div>

                  {/* Right Section - Contact Options */}
                  <div className="flex flex-col items-start gap-3">
                    {/* Icon Row */}
                    <div className="flex flex-row items-start gap-3">
                      {/* Email Button */}
                      <a
                        href={`mailto:${data?.dealerEmail || ''}`}
                        className="w-10 h-10 flex items-center justify-center hover:opacity-80 transition-opacity"
                        title={data?.dealerEmail ? `Email ${data?.dealerEmail}` : "No email available"}
                      >
                        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M34.375 11.6875H9.625C9.07799 11.6875 8.55339 11.9048 8.16659 12.2916C7.7798 12.6784 7.5625 13.203 7.5625 13.75V30.25C7.5625 30.797 7.7798 31.3216 8.16659 31.7084C8.55339 32.0952 9.07799 32.3125 9.625 32.3125H34.375C34.922 32.3125 35.4466 32.0952 35.8334 31.7084C36.2202 31.3216 36.4375 30.797 36.4375 30.25V13.75C36.4375 13.203 36.2202 12.6784 35.8334 12.2916C35.4466 11.9048 34.922 11.6875 34.375 11.6875ZM34.375 17.875L22 24.0625L9.625 17.875V13.75L22 19.9375L34.375 13.75V17.875Z" fill="#42A5F5" />
                        </svg>
                      </a>

                      {/* SMS/Messages Button */}
                      <a
                        href={`sms:${data?.dealerPhone || ''}`}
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

                      {/* Phone Button */}
                      <a
                        href={`tel:${data?.dealerPhone || ''}`}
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

                      {/* Messenger Button - Original */}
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

                      {/* WhatsApp Button */}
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

                    {/* Connect Button */}
                    <button
                      onClick={() => setIsContactModalOpen(true)}
                      className="w-full h-12 px-6 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] flex items-center justify-center transition-colors"
                    >
                      <span className="text-base font-medium leading-6 tracking-[-0.2px]">
                        Connect
                      </span>
                    </button>
                  </div>
                </CardContent>
              </Card>




              {/* Fast Pass CTA - Updated to match Figma */}
              <Card className="border-none bg-white dark:bg-slate-900 rounded-xl">
                <CardContent className="p-6 lg:p-8 flex flex-col gap-2">
                  {/* Header Section */}
                  <div className="flex flex-col gap-2">
                    <h3 className="text-2xl font-medium text-[#292929] dark:text-slate-50" style={{
                      fontFamily: 'Satoshi, sans-serif',
                      letterSpacing: '-0.5px',
                      lineHeight: '30px'
                    }}>
                      Simplify your car-buying journey.
                    </h3>

                    <p className="text-lg font-medium text-[#64748B] dark:text-slate-400" style={{
                      fontFamily: 'Satoshi, sans-serif',
                      letterSpacing: '-0.2px',
                      lineHeight: '28px'
                    }}>
                      With Fast Pass, you can
                    </p>
                  </div>

                  {/* Benefits List */}
                  <ul className="flex flex-col gap-4">
                    <li className="flex items-start gap-2">
                      <svg width="15" height="24" viewBox="0 0 15 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14.7596 15.1174C14.7596 13.9472 14.5535 12.8676 14.1332 11.8787C13.7129 10.8897 13.1278 10.0327 12.3779 9.29924C11.6197 8.56579 10.7297 7.99716 9.69136 7.60159C8.66124 7.19778 7.54047 7 6.33729 7H3.14805H2.08496H0V9.64536C1.92014 10.181 2.98323 11.4584 4.81272 13.4609L10.5237 14.9278C10.7215 14.9608 10.911 15.0102 11.0923 15.0762L11.1418 15.0844C12.0318 15.4223 12.7405 16.1393 13.0537 17.0622L13.7542 19.1472C13.8942 18.8917 14.0179 18.6363 14.1332 18.3643C14.5535 17.3754 14.7596 16.2876 14.7596 15.1174Z" fill="#008CFF" />
                        <path d="M7.52399 21.0175C7.52399 18.8913 5.80163 17.1689 3.67547 17.1689C3.09036 17.1689 2.53821 17.3008 2.052 17.5315C0.749927 18.1496 0 19.5341 0 20.9763V23.259H2.15089H2.54646C1.60699 22.7811 1.0054 21.7509 1.19494 20.5972C1.368 19.5753 2.19209 18.7265 3.21397 18.5452C4.80448 18.265 6.1972 19.4847 6.1972 21.0257C6.1972 22.0064 5.62857 22.847 4.81272 23.2673H6.38674C7.57344 23.2673 8.67772 23.0695 9.70784 22.6657C10.705 22.2784 11.5703 21.7262 12.3037 21.0257H7.52399V21.0175Z" fill="#008CFF" />
                      </svg>

                      <span className="text-lg font-medium text-[#424242] dark:text-slate-300 flex-1" style={{
                        fontFamily: 'Satoshi, sans-serif',
                        letterSpacing: '-0.2px',
                        lineHeight: '28px'
                      }}>
                        Save time with pre-filled paperwork.
                      </span>
                    </li>

                    <li className="flex items-start gap-2">
                      <svg width="15" height="24" viewBox="0 0 15 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14.7596 15.1174C14.7596 13.9472 14.5535 12.8676 14.1332 11.8787C13.7129 10.8897 13.1278 10.0327 12.3779 9.29924C11.6197 8.56579 10.7297 7.99716 9.69136 7.60159C8.66124 7.19778 7.54047 7 6.33729 7H3.14805H2.08496H0V9.64536C1.92014 10.181 2.98323 11.4584 4.81272 13.4609L10.5237 14.9278C10.7215 14.9608 10.911 15.0102 11.0923 15.0762L11.1418 15.0844C12.0318 15.4223 12.7405 16.1393 13.0537 17.0622L13.7542 19.1472C13.8942 18.8917 14.0179 18.6363 14.1332 18.3643C14.5535 17.3754 14.7596 16.2876 14.7596 15.1174Z" fill="#008CFF" />
                        <path d="M7.52399 21.0175C7.52399 18.8913 5.80163 17.1689 3.67547 17.1689C3.09036 17.1689 2.53821 17.3008 2.052 17.5315C0.749927 18.1496 0 19.5341 0 20.9763V23.259H2.15089H2.54646C1.60699 22.7811 1.0054 21.7509 1.19494 20.5972C1.368 19.5753 2.19209 18.7265 3.21397 18.5452C4.80448 18.265 6.1972 19.4847 6.1972 21.0257C6.1972 22.0064 5.62857 22.847 4.81272 23.2673H6.38674C7.57344 23.2673 8.67772 23.0695 9.70784 22.6657C10.705 22.2784 11.5703 21.7262 12.3037 21.0257H7.52399V21.0175Z" fill="#008CFF" />
                      </svg>

                      <span className="text-lg font-medium text-[#424242] dark:text-slate-300 flex-1" style={{
                        fontFamily: 'Satoshi, sans-serif',
                        letterSpacing: '-0.2px',
                        lineHeight: '28px'
                      }}>
                        Skip the sales pitch and hassle.
                      </span>
                    </li>

                    <li className="flex items-start gap-2">
                      <svg width="15" height="24" viewBox="0 0 15 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14.7596 15.1174C14.7596 13.9472 14.5535 12.8676 14.1332 11.8787C13.7129 10.8897 13.1278 10.0327 12.3779 9.29924C11.6197 8.56579 10.7297 7.99716 9.69136 7.60159C8.66124 7.19778 7.54047 7 6.33729 7H3.14805H2.08496H0V9.64536C1.92014 10.181 2.98323 11.4584 4.81272 13.4609L10.5237 14.9278C10.7215 14.9608 10.911 15.0102 11.0923 15.0762L11.1418 15.0844C12.0318 15.4223 12.7405 16.1393 13.0537 17.0622L13.7542 19.1472C13.8942 18.8917 14.0179 18.6363 14.1332 18.3643C14.5535 17.3754 14.7596 16.2876 14.7596 15.1174Z" fill="#008CFF" />
                        <path d="M7.52399 21.0175C7.52399 18.8913 5.80163 17.1689 3.67547 17.1689C3.09036 17.1689 2.53821 17.3008 2.052 17.5315C0.749927 18.1496 0 19.5341 0 20.9763V23.259H2.15089H2.54646C1.60699 22.7811 1.0054 21.7509 1.19494 20.5972C1.368 19.5753 2.19209 18.7265 3.21397 18.5452C4.80448 18.265 6.1972 19.4847 6.1972 21.0257C6.1972 22.0064 5.62857 22.847 4.81272 23.2673H6.38674C7.57344 23.2673 8.67772 23.0695 9.70784 22.6657C10.705 22.2784 11.5703 21.7262 12.3037 21.0257H7.52399V21.0175Z" fill="#008CFF" />
                      </svg>

                      <span className="text-lg font-medium text-[#424242] dark:text-slate-300 flex-1" style={{
                        fontFamily: 'Satoshi, sans-serif',
                        letterSpacing: '-0.2px',
                        lineHeight: '28px'
                      }}>
                        Enjoy a stress-free, transparent process.
                      </span>
                    </li>
                  </ul>

                  {/* Disclaimer */}
                  <p className="text-lg font-medium text-[#64748B] dark:text-slate-400" style={{
                    fontFamily: 'Satoshi, sans-serif',
                    letterSpacing: '-0.2px',
                    lineHeight: '28px'
                  }}>
                    No obligations. Just convenience.
                  </p>

                  {/* CTA Button */}
                  <Button
                    onClick={() => setShowFastPassModal(true)}
                    className="w-1/4 h-12 bg-[#008CFF] mb-5 hover:bg-[#0078DD] text-white rounded-[30px] font-medium text-base px-6 flex items-center justify-center gap-2"
                    style={{
                      fontFamily: 'Satoshi, sans-serif',
                      letterSpacing: '-0.2px',
                      lineHeight: '24px'
                    }}
                  >
                    <span>Get Started</span>
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7.29167 0C6.94649 0 6.66667 0.279822 6.66667 0.625C6.66667 0.970178 6.94649 1.25 7.29167 1.25C10.6284 1.25 13.3333 3.95495 13.3333 7.29167C13.3333 10.6284 10.6284 13.3333 7.29167 13.3333C6.94649 13.3333 6.66667 13.6132 6.66667 13.9583C6.66667 14.3035 6.94649 14.5833 7.29167 14.5833C11.3187 14.5833 14.5833 11.3187 14.5833 7.29167C14.5833 3.26459 11.3187 0 7.29167 0Z" fill="white" />
                      <path d="M6.01639 5.23361C5.77231 4.98953 5.77231 4.5938 6.01639 4.34972C6.26047 4.10565 6.6562 4.10565 6.90028 4.34972L9.40027 6.84972C9.64435 7.0938 9.64435 7.48953 9.40027 7.73361L6.90028 10.2336C6.6562 10.4777 6.26047 10.4777 6.01639 10.2336C5.77231 9.98953 5.77231 9.5938 6.01639 9.34972L7.44945 7.91667H0.625C0.279822 7.91667 0 7.63684 0 7.29167C0 6.94649 0.279822 6.66667 0.625 6.66667H7.44945L6.01639 5.23361Z" fill="white" />
                    </svg>

                  </Button>

                  {/* Illustration */}
                  <div className="w-full h-64 bg-[#F9FAFB] dark:bg-slate-800 rounded-xl flex items-center justify-center relative overflow-hidden">
                    <Image
                      src={"/images/individual_listings/car-rental-panel-1.svg"}
                      alt="Car buying illustration"
                      width={617}
                      height={256}
                      className="object-contain"
                    />


                    {/* Fallback placeholder */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="mx-auto mb-4">
                          <rect width="120" height="120" rx="12" fill="#E0E0E0" />
                          <path d="M40 60C40 48.954 48.954 40 60 40C71.046 40 80 48.954 80 60C80 71.046 71.046 80 60 80C48.954 80 40 71.046 40 60Z" fill="#008CFF" opacity="0.3" />
                          <path d="M55 55H65V65H55V55Z" fill="#008CFF" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>
          </div>

          {/* Finance Calculator & Payment Breakdown Section */}
          <div className="mt-12 max-w-8xl mx-auto">
            <FinanceSection listingPrice={data?.listingPrice} otdPrice={data?.otdPrice} data={data} />
          </div>
        </div>
      </div>

      {/* Image Gallery Modal */}
      {data?.images && data.images.length > 0 && (
        <Dialog open={showGalleryModal} onOpenChange={setShowGalleryModal}>
          <DialogContent className="max-w-7xl w-full bg-white dark:bg-slate-900 border-none p-0">
            <div className="relative w-full aspect-video bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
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
                className="absolute left-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800 flex items-center justify-center transition-all shadow-xl hover:scale-110 border-2 border-gray-200 dark:border-gray-700 p-2"
              >
                <ChevronLeft width={24} height={24} strokeWidth={2.5} />
              </button>

              <button
                onClick={handleNextImage}
                className="absolute right-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800 flex items-center justify-center transition-all shadow-xl hover:scale-110 border-2 border-gray-200 dark:border-gray-700 p-2"
              >
                <ChevronRight width={24} height={24} strokeWidth={2.5} />
              </button>

              <div className="absolute bottom-4 right-4 z-10 dark:bg-gray-900/90 bg-gray-400 text-white px-4 py-2 rounded-full text-sm font-semibold">
                {currentImageIndex + 1} / {data?.images?.length}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border-t border-[#E8E8E8] dark:border-slate-800 p-4 overflow-x-auto">
              <div className="flex gap-3">
                {data?.images?.map((src: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`flex-shrink-0 w-24 h-20 rounded-lg border-2 overflow-hidden transition-all ${idx === currentImageIndex
                      ? "border-[#008CFF] dark:border-blue-400 ring-2 ring-[#008CFF] dark:ring-blue-400"
                      : "border-[#E8E8E8] dark:border-slate-700 hover:border-[#008CFF] dark:hover:border-blue-400"
                      }`}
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

      <ChatbotWidget
        listing={data}
        onConnectClick={() => setIsContactModalOpen(true)}
      />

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
function FinanceSection({ listingPrice, otdPrice, data }: { listingPrice: number; otdPrice: number; data: any }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[500px_1fr]">
      {/* Calculate Your Payment - Left Side */}
      <CalculatorTab listingPrice={listingPrice} otdPrice={otdPrice} />

      {/* OutTheDoor Payment Breakdown - Right Side */}
      <PaymentBreakdownTab data={data} />
    </div>
  );
}

function CalculatorTab({ listingPrice, otdPrice }: { listingPrice: number; otdPrice: number }) {
  const [downPaymentPercent, setDownPaymentPercent] = useState(15);
  const [creditScore, setCreditScore] = useState("good");
  const [loanTerm, setLoanTerm] = useState(60);

  const downPayment = (otdPrice * downPaymentPercent) / 100;
  const loanAmount = otdPrice - downPayment;

  const getAPR = (score: string) => {
    const aprMap: Record<string, number> = {
      "excellent": 4.5,
      "good": 5.5,
      "fair": 7.5,
      "rebuilding": 10.5,
    };
    return aprMap[score] || 5.5;
  };

  const apr = getAPR(creditScore);
  const monthlyRate = apr / 100 / 12;
  const monthlyPayment =
    loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) / (Math.pow(1 + monthlyRate, loanTerm) - 1);

  return (
    <div className="flex flex-col max-h-max items-start p-6 lg:p-8 gap-6 w-full max-w-[500px] bg-white dark:bg-slate-900 border border-[#E8E8E8] dark:border-slate-700 rounded-xl">
      <div className="flex flex-col items-start gap-6 w-full">
        <h3
          className="text-2xl font-medium text-[#292929] dark:text-slate-50"
          style={{
            fontFamily: 'Satoshi, sans-serif',
            letterSpacing: '-0.5px',
            lineHeight: '30px'
          }}
        >
          Calculate Your Payment
        </h3>

        {/* Down Payment Input */}
        <div className="flex flex-col items-start gap-[5px] w-full">
          <label
            className="text-base font-medium text-[#424242] dark:text-slate-300"
            style={{
              fontFamily: 'Satoshi, sans-serif',
              letterSpacing: '-0.2px',
              lineHeight: '24px'
            }}
          >
            Down Payment ( 0% )
          </label>
          <input
            type="text"
            value={`$${downPayment.toFixed(0)}`}
            readOnly
            className="flex items-center w-full h-[46px] px-[22px] py-3 bg-white dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-600 rounded-lg text-base text-[#191919] dark:text-slate-50"
            style={{
              fontFamily: 'Satoshi, sans-serif',
              letterSpacing: '-0.16px',
              lineHeight: '24px'
            }}
          />
        </div>

        {/* Total Display */}
        <div className="flex justify-between items-start w-full h-[30px]">
          <span
            className="text-xl font-normal text-[#424242] dark:text-slate-300"
            style={{
              fontFamily: 'Satoshi, sans-serif',
              letterSpacing: '-0.3px',
              lineHeight: '28px'
            }}
          >
            Total
          </span>
          <span
            className="text-2xl font-medium text-[#424242] dark:text-slate-50"
            style={{
              fontFamily: 'Satoshi, sans-serif',
              letterSpacing: '-0.5px',
              lineHeight: '30px'
            }}
          >
            ${monthlyPayment.toFixed(2)}
          </span>
        </div>

        {/* Credit Score Selection */}
        <div className="flex flex-col items-start gap-4 w-full">
          <label
            className="text-base font-medium text-[#424242] dark:text-slate-300"
            style={{
              fontFamily: 'Satoshi, sans-serif',
              letterSpacing: '-0.2px',
              lineHeight: '24px'
            }}
          >
            Credit Score
          </label>
          <div className="flex items-start gap-3 w-full">
            {[
              { label: "Rebuilding", value: "rebuilding", range: "<640" },
              { label: "Fair", value: "fair", range: "641-699" },
              { label: "Good", value: "good", range: "700-749" },
              { label: "Excellent", value: "excellent", range: "750-850" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setCreditScore(option.value)}
                className={`flex flex-col justify-center items-center flex-1 h-[80.25px] rounded-xs transition-all ${creditScore === option.value
                  ? "bg-[#008CFF] border-none text-white"
                  : "bg-[#F4F4F5] dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-600 text-[#424242] dark:text-slate-300"
                  }`}
              >
                <div className="flex flex-col items-center p-0">
                  <span
                    className="text-xs font-bold"
                    style={{
                      fontFamily: 'Satoshi, sans-serif',
                      lineHeight: '18px'
                    }}
                  >
                    {option.label}
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{
                      fontFamily: 'Satoshi, sans-serif',
                      letterSpacing: '-0.1px',
                      lineHeight: '18px'
                    }}
                  >
                    {option.range}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Loan Term Selection */}
        <div className="flex flex-col items-start gap-4 w-full rounded-none">
          <div className="flex justify-between items-center w-full h-6 rounded-none">
            <label
              className="text-base font-medium text-[#424242] dark:text-slate-300"
              style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '24px'
              }}
            >
              Loan Term
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLoanTerm(Math.max(24, loanTerm - 12))}
                className="w-4 h-4 flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4 text-[#737373]" />
              </button>
              <button
                onClick={() => setLoanTerm(Math.min(84, loanTerm + 12))}
                className="w-4 h-4 flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4 text-[#737373]" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full">
            {[48, 60, 72].map((term) => (
              <button
                key={term}
                onClick={() => setLoanTerm(term)}
                className={`flex justify-center items-center flex-1 h-[72.25px] rounded-none transition-all ${loanTerm === term
                  ? "bg-[#008CFF] border-none text-white"
                  : "bg-[#F4F4F5] dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-600 text-[#424242] dark:text-slate-300"
                  }`}
              >
                <div className="flex flex-col items-center">
                  <span
                    className="text-xs font-bold"
                    style={{
                      fontFamily: 'Satoshi, sans-serif',
                      lineHeight: '18px'
                    }}
                  >
                    {term}
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{
                      fontFamily: 'Satoshi, sans-serif',
                      letterSpacing: '-0.1px',
                      lineHeight: '18px'
                    }}
                  >
                    Months
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Calculate Button */}
        <Button
          className="flex justify-center items-center w-full h-12 px-6 gap-2 bg-[#008CFF] hover:bg-[#0078DD] text-white rounded-[30px] font-medium text-base"
          style={{
            fontFamily: 'Satoshi, sans-serif',
            letterSpacing: '-0.2px',
            lineHeight: '24px'
          }}
        >
          Calculate
        </Button>
      </div>
    </div>
  );
}

function PaymentBreakdownTab({ data }: { data: any }) {
  const [downPayment, setDownPayment] = useState(2000);
  const [tradeIn, setTradeIn] = useState(3000);
  const [creditScore, setCreditScore] = useState("good");
  const [loanTerm, setLoanTerm] = useState(60);

  const getAPR = (score: string) => {
    const aprMap: Record<string, number> = {
      "excellent": 4.5,
      "good": 5.5,
      "fair": 7.5,
      "rebuilding": 10.5,
    };
    return aprMap[score] || 5.5;
  };

  const apr = getAPR(creditScore);
  const loanBalance = (data?.otdPrice || 0) - downPayment - tradeIn;
  const monthlyRate = apr / 100 / 12;
  const numberOfPayments = loanTerm;
  const monthlyPayment =
    loanBalance * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
    (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
  const totalLoanInterest = monthlyPayment * numberOfPayments - loanBalance;
  const totalFinancedCost = loanBalance + totalLoanInterest;

  return (
    <Card className="border border-[#E8E8E8] dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl p-8 h-fit">
      <div className="flex flex-col gap-6">
        <h3 className="text-2xl font-medium text-[#292929] dark:text-slate-50" style={{
          fontFamily: 'Satoshi, sans-serif',
          letterSpacing: '-0.5px',
          lineHeight: '30px'
        }}>
          OutheDoor Payment Breakdown
        </h3>

        <div className="flex flex-col gap-4">
          {/* First Section - Listing Price to Dealer Fees */}
          <div className="flex flex-col gap-2">
            {/* Listing Price */}
            <div className="flex justify-center items-center px-4 py-2 h-11 bg-[#F4F4F5] dark:bg-slate-800 rounded">
              <span className="flex-1 text-lg font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Listing Price
              </span>
              <span className="text-lg font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${data?.listingPrice?.toLocaleString()}
              </span>
            </div>

            {/* Taxes */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Taxes
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${data?.taxes?.toLocaleString() || "2,000"}
              </span>
            </div>

            {/* Registration and Title Fees */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Registration and Title Fees
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${data?.registrationFees?.toLocaleString() || "1,000"}
              </span>
            </div>

            {/* Dealer Fees */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Dealer Fees
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                {/* ${session?.user?.company?.fees.toLocaleString() || "0"} */}
              </span>
            </div>
          </div>

          {/* Second Section - OutTheDoor Price to Down Payment */}
          <div className="flex flex-col gap-2">
            {/* OutTheDoor Price */}
            <div className="flex justify-center items-center px-4 py-2 h-11 bg-[#F4F4F5] dark:bg-slate-800 rounded">
              <span className="flex-1 text-lg font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                OutTheDoor Price
              </span>
              <span className="text-lg font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${data?.otdPrice?.toLocaleString()}
              </span>
            </div>

            {/* Trade-In */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Trade-In
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${tradeIn.toLocaleString()}
              </span>
            </div>

            {/* Down Payment */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Down Payment
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${downPayment.toLocaleString()}
              </span>
            </div>

            {/* OutTheDoor Payment Breakdown Title */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-bold text-[#191919] dark:text-slate-50" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                "OutTheDoor Payment Breakdown"
              </span>
            </div>
          </div>

          {/* Third Section - Loan Details */}
          <div className="flex flex-col gap-2">
            {/* Loan Balance */}
            <div className="flex justify-center items-center px-4 py-2 h-11 bg-[#F4F4F5] dark:bg-slate-800 rounded">
              <span className="flex-1 text-lg font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Loan Balance
              </span>
              <span className="text-lg font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${loanBalance.toLocaleString()}
              </span>
            </div>

            {/* Term */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Term
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                {loanTerm} months
              </span>
            </div>

            {/* APR */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                APR
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                {apr}%
              </span>
            </div>

            {/* Total Loan Interest Amount */}
            <div className="flex justify-center items-center px-4 py-1 h-9 rounded">
              <span className="flex-1 text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                Total Loan Interest Amount
              </span>
              <span className="text-lg font-normal text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.2px',
                lineHeight: '28px'
              }}>
                ${totalLoanInterest.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Fourth Section - Final Costs */}
          <div className="flex flex-col gap-2">
            {/* OutTheDoor Financed Cost */}
            <div className="flex justify-center items-center px-4 py-2 h-11 bg-[#F4F4F5] dark:bg-slate-800 rounded">
              <span className="flex-1 text-xl font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.3px',
                lineHeight: '28px'
              }}>
                OutTheDoor Financed Cost
              </span>
              <span className="text-xl font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.3px',
                lineHeight: '28px'
              }}>
                ${totalFinancedCost.toFixed(2)}
              </span>
            </div>

            {/* Estimated Monthly Cost */}
            <div className="flex justify-center items-center px-4 py-2 h-11 bg-[#F4F4F5] dark:bg-slate-800 rounded">
              <span className="flex-1 text-xl font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.3px',
                lineHeight: '28px'
              }}>
                Estimated Monthly Cost
              </span>
              <span className="text-xl font-bold text-[#424242] dark:text-slate-300" style={{
                fontFamily: 'Satoshi, sans-serif',
                letterSpacing: '-0.3px',
                lineHeight: '28px'
              }}>
                ${monthlyPayment.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-lg font-normal text-[#64748B] dark:text-slate-400" style={{
            fontFamily: 'Satoshi, sans-serif',
            letterSpacing: '-0.2px',
            lineHeight: '28px'
          }}>
            Prices are Estimates and may differ at time of purchase
          </p>
        </div>
      </div>
    </Card>


  );
}
