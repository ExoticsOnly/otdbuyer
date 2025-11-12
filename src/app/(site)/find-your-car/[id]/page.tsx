"use client";

import { getIndividualListing } from "./actions";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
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
import { MapPin, Share2, Heart, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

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

  const overviewData = [
    { label: "Year", value: data?.year || "N/A" },
    { label: "Make", value: data?.make || "N/A" },
    { label: "Model", value: data?.modelName || "N/A" },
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
              <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-50">
                {data?.year} {data?.make} {data?.modelName}
              </h1>
              {data?.trim && (
                <p className="text-lg text-gray-600 dark:text-slate-400 mt-1">{data?.trim}</p>
              )}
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
                  src={data?.images?.[currentImageIndex] || data?.thumbnailS3 || "/placeholder.jpg"}
                  alt={`${data?.year} ${data?.make} ${data?.modelName}`}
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
              <Card className="border border-[#E8E8E8] dark:border-slate-700 bg-white dark:bg-slate-900">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 mb-2">{data?.dealerName || "Authorized Dealer"}</h3>
                  <p className="text-gray-600 dark:text-slate-400 flex items-center gap-2 mb-6">
                    <MapPin className="w-4 h-4" />
                    {data?.dealerAddress || "Contact dealer for address"}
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
        </div>
      </div>

      {/* Image Gallery Modal */}
      {data?.images && data.images.length > 0 && (
        <Dialog open={showGalleryModal} onOpenChange={setShowGalleryModal}>
          <DialogContent className="max-w-7xl w-full bg-white dark:bg-slate-900 border-none p-0">
            <div className="relative w-full aspect-video bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
              <Image
                src={data?.images?.[currentImageIndex] || "/placeholder.jpg"}
                alt={`${data?.year} ${data?.make} ${data?.modelName}`}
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
    </>
  );
}
