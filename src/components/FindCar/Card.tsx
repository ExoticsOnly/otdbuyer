import Link from "next/link";
import { Gauge, Fuel, MapPin, Repeat, MessageCircle, Phone } from "lucide-react";

export interface ICard {
  id: number;
  listingPrice: number | null;
  mileage: number | null;
  model: string;
  otdPrice: number | null;
  images: string[];
  year: number | null;
  make: string | null;
  trim: string | null;
  bodyType: string | null;
  fuelType: string | null;
  transmission: string | null;
  driveType: string | null;
  cylinders: string | null;
  seats: number | null;
  exteriorColor: string | null;
  interiorColor: string | null;
  zipcode: string | null;
  distanceMeter: number | null;
  sellerType: string | null;
  exteriorFeatures: string[];
  interiorFeatures: string[];
  technologyFeatures: string[];
  safetyFeatures: string[];
  otherFeatures: string[];
  features: string[];
}


const Card = ({
  id,
  listingPrice,
  mileage,
  model,
  otdPrice,
  year,
  images,
}: ICard) => {
  const thumbnailS3 = images && images.length > 0 ? images[0] : "";
  return (
    <div className="group flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-[#E8E8E8] dark:border-slate-800 overflow-hidden transition-all duration-200 hover:shadow-lg w-full">
      {/* Image Container - Much Larger - Clickable */}
      <Link href={`/find-your-car/${id}`}>
        <div className="relative w-full h-[240px] bg-gray-200 dark:bg-slate-700 overflow-hidden cursor-pointer">
          <img
          src={thumbnailS3}
          alt={`${model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        />
      </div>
    </Link>

    {/* Content Container - Ultra Compact - Clickable */}
    <Link href={`/find-your-car/${id}`}>
      <div className="flex flex-col px-4 py-4 cursor-pointer">
        {/* Title and Mileage */}
        <div className="flex flex-col gap-0">
          <h2 className="text-base font-bold text-[#424242] dark:text-slate-50 leading-[18px] tracking-tight">
            {model}
          </h2>
          <p className="text-xs font-medium text-[#737373] dark:text-slate-400 leading-[14px] mt-[4px]">
            {(mileage || 0).toLocaleString()} miles
          </p>
        </div>

        {/* Price Section */}
        <div className="flex flex-col gap-0 mt-[2px]">
          <p className="text-lg font-bold text-[#008CFF] dark:text-blue-400 leading-[18px] tracking-tight">
            ${(otdPrice || 0).toLocaleString()}
          </p>
          <p className="text-xs font-medium text-[#737373] dark:text-slate-400 leading-[13px] mt-[1px]">
            ${(listingPrice || 0).toLocaleString()} Listing Price
          </p>
        </div>

        {/* Stats Row */}
        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="flex flex-col items-center gap-0">
            <Gauge className="w-6 h-6 text-[#737373] dark:text-slate-400 mb-0.5" />
            <span className="text-[10px] text-[#737373] dark:text-slate-400 leading-3">20 MPG</span>
          </div>
          <div className="flex flex-col items-center gap-0">
            <Fuel className="w-6 h-6 text-[#737373] dark:text-slate-400 mb-0.5" />
            <span className="text-[10px] text-[#737373] dark:text-slate-400 leading-3">Gas</span>
          </div>
          <div className="flex flex-col items-center gap-0">
            <MapPin className="w-6 h-6 text-[#737373] dark:text-slate-400 mb-0.5" />
            <span className="text-[10px] text-[#737373] dark:text-slate-400 leading-3">0.4 Mi</span>
          </div>
          <div className="flex flex-col items-center gap-0">
            <Repeat className="w-6 h-6 text-[#737373] dark:text-slate-400 mb-0.5" />
            <span className="text-[10px] text-[#737373] dark:text-slate-400 leading-3">Auto</span>
          </div>
        </div>
      </div>
    </Link>
    {/* Footer with Actions - Compact */}
    <div className="bg-[#F7F7F7] dark:bg-slate-800 px-4 py-2 flex items-center justify-between">
      {/* Contact Icons */}
      <div className="flex items-center gap-2">
        {/* Phone Button */}
        {/* <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log("Call clicked");
          }}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm"
        > */}

        <div className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log("Call clicked");
          }}
        >
          <svg className="w-4 h-4 text-black dark:text-white fill-current cursor-pointer" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
          </svg>
        </div>
        {/* </button> */}

        {/* Message Button */}
        {/* <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log("Message clicked");
          }}
          className="w-8 h-8 rounded-full bg-[#008CFF] hover:bg-[#0070CC] flex items-center justify-center hover:scale-110 transition-all shadow-sm"
        > */}
        <div className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log("Message clicked");
          }}
        >
          <svg className="w-4 h-4 text-black dark:text-white fill-current cursor-pointer" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
          </svg>
        </div>
        {/* </button> */}
      </div>
      {/* View Details Link */}
      <Link
        href={`/find-your-car/${id}`}
        className="flex items-center gap-1.5 text-sm font-medium text-[#008CFF] dark:text-blue-400 hover:underline"
      >
        <span>View Details</span>
        <span>→</span>
      </Link>
    </div>
  </div>
  );
};

export default Card;
