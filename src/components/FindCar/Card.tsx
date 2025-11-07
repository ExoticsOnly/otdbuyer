import Link from "next/link";
import { Gauge, Fuel, MapPin, Repeat } from "lucide-react";

export interface ICard {
  id: number;
  listingPrice: number;
  mileage: number;
  model: string;
  otdPrice: number;
  thumbnailS3: string;
  year: number;
}

const Card = ({
  id,
  listingPrice,
  mileage,
  model,
  otdPrice,
  thumbnailS3,
  year,
}: ICard) => (
  <Link href={`/find-your-car/${id}`}>
    <div className="group flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-[#E8E8E8] dark:border-slate-800 overflow-hidden transition-all duration-200 hover:shadow-lg w-full">
      {/* Image Container - Much Larger */}
      <div className="relative w-full h-[240px] bg-gray-200 dark:bg-slate-700 overflow-hidden">
        <img
          src={thumbnailS3}
          alt={`${year} ${model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        />
      </div>
      {/* Content Container - Ultra Compact */}
      <div className="flex flex-col px-4 py-4">
        {/* Title and Mileage */}
        <div className="flex flex-col gap-0">
          <h2 className="text-base font-bold text-[#424242] dark:text-slate-50 leading-[18px] tracking-tight">
            {year} {model}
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


      {/* Footer with Actions - Compact */}
      <div className="bg-[#F7F7F7] dark:bg-slate-800 px-4 py-2 flex items-center justify-between">
        {/* Contact Icons */}
        <div className="flex items-center gap-2">
          <button className="w-7 h-7 rounded-md bg-white dark:bg-slate-700 flex items-center justify-center hover:scale-110 transition-transform">
            <span className="text-[#22AD5C] text-base">📞</span>
          </button>
          <button className="w-7 h-7 rounded-md bg-white dark:bg-slate-700 flex items-center justify-center hover:scale-110 transition-transform">
            <span className="text-[#008CFF] text-base">💬</span>
          </button>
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
  </Link>
);

export default Card;
