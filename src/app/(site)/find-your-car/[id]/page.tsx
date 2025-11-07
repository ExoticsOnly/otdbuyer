"use client";

import { getIndividualListing } from "./actions";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MapPin, Share2, Heart, ChevronLeft, ChevronRight, CheckCircle2, X } from "lucide-react";
import Calculator from "@/components/FindCar/Calculator";
import DealerContact from "@/components/FindCar/DealerContact";

export default async function IndividualListingWrapper({ params }: { params: { id: string } }) {
  const response = await getIndividualListing({ id: params?.id });
  const data = response?.data;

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

  const overviewData = [
    { label: "Features", value: data?.features?.length || "N/A" },
    { label: "Body Style", value: "4 Door Sedan" },
    { label: "Drive Type", value: "4WD" },
    { label: "Exterior Color", value: data?.color || "N/A" },
    { label: "Interior Color", value: "Black/Red" },
    { label: "Engine", value: data?.engine || "N/A" },
    { label: "Horse Power", value: data?.horsepower || "N/A" },
  ];

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % data?.images?.length);
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + data?.images?.length) % data?.images?.length);
  };

  return (
    <>
      <div className="min-h-screen bg-[#F9FAFB] dark:bg-slate-950 mt-20 px-30 py-20">
        {/* Header with pricing card */}
        <div className="bg-white dark:bg-slate-900 px-10 py-10 border-b border-[#E8E8E8] dark:border-slate-800 rounded-xl">
          <div className="flex items-center justify-between max-w-8xl">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-50">
                {data?.year} {data?.make} {data?.modelName}
              </h1>
            </div>

            {/* OTD Price Card */}
            <div className="bg-white dark:bg-slate-900 border-none shadow-none">
              <div className="flex flex-col items-start justify-between pl-4 space-y-2">
                <p className="text-sm text-gray-600 dark:text-slate-400 leading-none m-0">OTD Price</p>
                <p className="text-3xl font-bold text-[#008CFF] dark:text-blue-400 leading-none m-0 -mt-1">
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
                  src={data?.thumbnailS3 || "/placeholder.jpg"}
                  alt={`${data?.year} ${data?.make} ${data?.modelName}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                  priority
                />
                {/* <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-[#008CFF]" />
                  </div>
                </div> */}
              </button>

              {/* Thumbnail gallery */}
              <div className="flex gap-4 items-center">
                <button
                  onClick={handlePrevImage}
                  className="p-2 border border-[#BBBEC9] dark:border-slate-600 rounded-full hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                </button>

                <div className="flex gap-3 flex-1 overflow-x-auto">
                  {data?.images?.slice(0, 4).map((img: any, idx: any) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setShowGalleryModal(true);
                        setCurrentImageIndex(idx);
                      }}
                      className={`flex-shrink-0 w-32 h-24 rounded-lg border-2 overflow-hidden transition-colors ${idx === 0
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
                    <p className="text-xs text-gray-500 dark:text-slate-500 mb-1 uppercase tracking-wide">Engine</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-slate-50">{data?.horsepower || "N/A"} hp</p>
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

                  <AccordionItem value="features" className="border-0 mt-4 pt-4 border-t border-[#E8E8E8] dark:border-slate-700">
                    <AccordionTrigger className="text-xl font-semibold text-gray-900 dark:text-slate-50 hover:no-underline py-0 mb-4">
                      Features
                    </AccordionTrigger>
                    <AccordionContent className="pt-4">
                      <div className="grid grid-cols-2 gap-3">
                        {data?.features?.map((feature: any, idx: any) => (
                          <div key={idx} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#008CFF] dark:text-blue-400" />
                            <span className="text-sm text-gray-700 dark:text-slate-300">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="safety" className="border-0 mt-4 pt-4 border-t border-[#E8E8E8] dark:border-slate-700">
                    <AccordionTrigger className="text-xl font-semibold text-gray-900 dark:text-slate-50 hover:no-underline py-0 mb-4">
                      Safety
                    </AccordionTrigger>
                    <AccordionContent className="pt-4">
                      <div className="grid grid-cols-2 gap-3">
                        {data?.safetyFeatures?.map((feature: any, idx: any) => (
                          <div key={idx} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#008CFF] dark:text-blue-400" />
                            <span className="text-sm text-gray-700 dark:text-slate-300">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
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
                    <div className="bg-[#F4F4F5] dark:bg-slate-800 rounded py-3 flex justify-between">
                      <span className="font-bold text-gray-900 dark:text-slate-50">Listing Price</span>
                      <span className="font-bold text-gray-900 dark:text-slate-50">${data?.listingPrice?.toLocaleString()}</span>
                    </div>

                    <div className="py-3 flex justify-between">
                      <span className="text-gray-900 dark:text-slate-300">Taxes</span>
                      <span className="text-gray-900 dark:text-slate-300">${data?.taxes?.toLocaleString() || "0"}</span>
                    </div>

                    <div className="py-3 flex justify-between border-b border-[#E8E8E8] dark:border-slate-700">
                      <span className="text-gray-900 dark:text-slate-300">Registration and Title Fees</span>
                      <span className="text-gray-900 dark:text-slate-300">${data?.registrationFees?.toLocaleString() || "0"}</span>
                    </div>

                    <div className="py-3 flex justify-between">
                      <span className="text-gray-900 dark:text-slate-300">Dealer Fees</span>
                      <span className="text-gray-900 dark:text-slate-300">${data?.dealerFees?.toLocaleString() || "0"}</span>
                    </div>

                    <div className="bg-[#F4F4F5] dark:bg-slate-800 rounded py-3 flex justify-between mt-6">
                      <span className="font-bold text-gray-900 dark:text-slate-50">OutTheDoor Price</span>
                      <span className="font-bold text-[#008CFF] dark:text-blue-400 text-lg">${data?.otdPrice?.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Dealer Contact */}
              <Card className="border border-[#E8E8E8] dark:border-slate-700 bg-white dark:bg-slate-900">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 mb-2">{data?.dealerName || "Authorized Dealer"}</h3>
                  <p className="text-gray-600 dark:text-slate-400 flex items-center gap-2 mb-6">
                    <MapPin className="w-4 h-4" />
                    {data?.dealerAddress || "123 Main St, City, State"}
                  </p>

                  <div className="flex gap-3">
                    <a
                      href={`tel:${data?.dealerPhone}`}
                      className="w-11 h-11 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                    >
                      <span className="text-sm">☎️</span>
                    </a>
                    <a
                      href={`mailto:${data?.dealerEmail}`}
                      className="w-11 h-11 rounded-lg bg-blue-50 dark:bg-blue-950 flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors"
                    >
                      <span className="text-sm">✉️</span>
                    </a>
                    <a
                      href="#"
                      className="w-11 h-11 rounded-lg bg-green-50 dark:bg-green-950 flex items-center justify-center hover:bg-green-100 dark:hover:bg-green-900 transition-colors"
                    >
                      <span className="text-sm">💬</span>
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Fast Pass CTA */}
              <Card className="border border-[#008CFF] dark:border-blue-900 bg-blue-50 dark:bg-blue-950/30">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-[#008CFF] dark:text-blue-400" />
                    Simplify your car-buying journey.
                  </h3>
                  <p className="text-gray-600 dark:text-slate-400 mb-4">With Fast Pass, you can:</p>

                  <ul className="space-y-3 mb-6">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#008CFF] dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-900 dark:text-slate-300">Save time with pre-filled paperwork</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#008CFF] dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-900 dark:text-slate-300">Skip the sales pitch and hassle</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#008CFF] dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-900 dark:text-slate-300">Enjoy a stress-free, transparent process</span>
                    </li>
                  </ul>

                  <p className="text-xs text-gray-600 dark:text-slate-400 italic mb-6">No obligations. Just convenience.</p>

                  <Button className="w-full h-12 bg-[#008CFF] hover:bg-[#0078DD] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-semibold rounded-full">
                    Get Started with Fast Pass
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Finance Calculator Section */}
          {/* <div className="mt-12 max-w-7xl mx-auto">
            <div className="bg-white dark:bg-slate-900 rounded-lg border border-[#E8E8E8] dark:border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-50 mb-8">Calculate Your Payment</h2>
              <Calculator listingPrice={data?.listingPrice} otdPrice={data?.otdPrice} />
            </div>
          </div> */}
        </div>
      </div>

      {/* Image Gallery Modal */}
      <Dialog open={showGalleryModal} onOpenChange={setShowGalleryModal}>
        <DialogContent className="max-w-7xl w-full bg-white dark:bg-slate-900 border-none p-0">
          {/* Main Image Container */}
          <div className="relative w-full aspect-video bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
            {/* Main Image - Clickable */}
            <button
              onClick={() => setShowGalleryModal(true)}
              className="relative w-full aspect-video bg-white dark:bg-slate-800 overflow-hidden border border-[#E8E8E8] dark:border-slate-700 hover:opacity-90 transition-opacity cursor-pointer group"
            >
              <Image
                src={data?.images?.[currentImageIndex] || data?.thumbnailS3 || "/placeholder.jpg"}
                alt={`${data?.year} ${data?.make} ${data?.modelName}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-200 rounded-none"
                priority
                key={currentImageIndex} // Force re-render on index change
              />
              {/* <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-[#008CFF]" />
                </div>
              </div> */}
            </button>

            {/* Previous Button */}
            <button
              onClick={handlePrevImage}
              className="absolute left-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800 flex items-center justify-center transition-all shadow-xl hover:scale-110 border-2 border-gray-200 dark:border-gray-700"
            >
              <ChevronLeft width={24} height={24} strokeWidth={2.5} />
            </button>

            {/* Next Button */}
            <button
              onClick={handleNextImage}
              className="absolute right-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800 flex items-center justify-center transition-all shadow-xl hover:scale-110 border-2 border-gray-200 dark:border-gray-700"
            >
              <ChevronRight strokeWidth={2.5} />
            </button>


            {/* Image Counter */}
            <div className="absolute bottom-4 right-4 z-10 dark:bg-gray-900/90 bg-gray-400 text-white px-4 py-2 rounded-full text-sm font-semibold">
              {currentImageIndex + 1} / {data?.images?.length}
            </div>
          </div>

          {/* Thumbnail Strip */}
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
    </>
  );
}
