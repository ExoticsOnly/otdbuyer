import { getIndividualListing } from "./actions";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MapPin, Gauge, Fuel, Settings2, CheckCircle2 } from "lucide-react";
import Calculator from "@/components/FindCar/Calculator";
import DealerContact from "@/components/FindCar/DealerContact";
import ChatbotWidget from "@/components/ChatbotWidget/widget"; // Add this import


export default async function IndividualListing({ params }: { params: { id: string } }) {
  const data = await getIndividualListing({ id: params?.id });

  if (!data) {
    return <div>Listing not found</div>;
  }

  const overviewData = [
    { label: "Body Style", value: data?.style || "N/A" },
    { label: "Drive Type", value: data?.driveType || "N/A" },
    { label: "Exterior Color", value: data?.exteriorColor || "N/A" },
    { label: "Interior Color", value: data?.interiorColor || "N/A" },
    { label: "Engine", value: data?.engine || "N/A" },
    { label: "Horse Power", value: data?.horsePower || "N/A" },
  ];

  return (
    <>
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="my-auto">
          <h1 className="mb-2 text-2xl font-bold tracking-tight">
            {data?.year} {data?.make?.toUpperCase()} {data?.model}
          </h1>
          {/* <div className="flex items-center gap-0 text-muted-foreground">
            <Badge variant="outline">{data?.condition || "Used"}</Badge>
            <Separator orientation="vertical" className="h-4" />
            <span className="text-sm">VIN: {data?.vin || "N/A"}</span>
          </div> */}
        </div>

        <Card className="w-full border-2 border-primary md:w-auto">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Out-The-Door Price</p>
            <h2 className="text-3xl font-bold text-primary">
              ${data?.otdPrice?.toLocaleString()}
            </h2>
          </CardContent>
        </Card>
      </div>


      {/* Main Grid */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left Column - Images & Details */}
        <div className="space-y-6">
          {/* Main Image */}
          <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
            <Image
              src={data?.thumbnailS3 || "/placeholder.jpg"}
              alt={`${data?.year} ${data?.make} ${data?.model}`}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="flex flex-col items-center p-4">
                <Gauge className="mb-2 h-5 w-5 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Mileage</p>
                <p className="font-semibold">{data?.mileage?.toLocaleString()} mi</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col items-center p-4">
                <Settings2 className="mb-2 h-5 w-5 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Transmission</p>
                <p className="font-semibold">{data?.transmission || "Auto"}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col items-center p-4">
                <Fuel className="mb-2 h-5 w-5 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Fuel Type</p>
                <p className="font-semibold">{data?.fuelType || "Gasoline"}</p>
              </CardContent>
            </Card>
          </div>

          {/* Overview Accordion */}
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="overview">
              <AccordionTrigger className="text-lg font-semibold">
                Vehicle Overview
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {overviewData.map((item, idx) => (
                    <div key={idx} className="flex justify-between border-b pb-2 last:border-0">
                      <span className="text-sm text-muted-foreground">{item.label}</span>
                      <span className="text-sm font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Right Column - Pricing & Dealer */}
        <div className="space-y-6">
          {/* Price Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Price Breakdown</CardTitle>
              <CardDescription>Complete out-the-door pricing details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-lg">
                <span className="font-semibold">Listing Price</span>
                <span className="font-bold">${data?.listingPrice?.toLocaleString()}</span>
              </div>

              <Separator />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Taxes</span>
                  <span>${data?.taxes?.toLocaleString() || "0"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Registration & Title</span>
                  <span>${data?.registrationFees?.toLocaleString() || "0"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Dealer Fees</span>
                  <span>${data?.fees?.toLocaleString()}</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between text-xl">
                <span className="font-bold">Out-The-Door Price</span>
                <span className="font-bold text-primary">
                  ${data?.otdPrice?.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-[#E8E8E8] dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl">
            <CardContent className="p-0">
              <div className="p-6 md:p-8 flex flex-row justify-between items-center gap-3">
                {/* Left Section - Dealer Info */}
                <div className="flex flex-col items-start gap-2">
                  <h3 className="text-2xl font-medium text-[#292929] dark:text-slate-50 leading-[30px] tracking-[-0.5px]">
                    {data?.dealerName || "Authorized Dealer"}
                  </h3>
                  <p className="text-base font-normal text-[#64748B] dark:text-slate-400 leading-6 tracking-[-0.2px] flex items-center gap-0">
                    <MapPin className="h-4 w-4 mr-1" />
                    {data?.address || "123 Main St, City, State"}
                  </p>
                </div>

                {/* Right Section - Contact Icons */}
                <div className="flex flex-row items-start gap-3 flex-shrink-0">
                  <DealerContact />
                </div>
              </div>
            </CardContent>
          </Card>


          {/* Fast Pass CTA */}
          <Card className="border-primary bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Simplify Your Car Buying Journey
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                With Fast Pass, you can:
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>Save time with pre-filled paperwork</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>Skip the sales pitch and hassle</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>Enjoy a stress-free, transparent process</span>
                </li>
              </ul>
              <p className="text-xs italic text-muted-foreground">
                No obligations. Just convenience.
              </p>
              <Button className="w-full" size="lg">
                Get Started with Fast Pass
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Finance Calculator */}
      <div className="mt-8">
        <Calculator listingPrice={data?.listingPrice} otdPrice={data?.otdPrice} />
      </div>

  
    </div>

      {/* Chatbot Widget */}
      <ChatbotWidget />
    </>
  );
}
