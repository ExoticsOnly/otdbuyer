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
          alt={`${model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        />
      </div>
      {/* Content Container - Ultra Compact */}
      <div className="flex flex-col px-4 py-4">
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


      {/* Footer with Actions - Compact */}
      <div className="bg-[#F7F7F7] dark:bg-slate-800 px-4 py-2 flex items-center justify-between">
        {/* Contact Icons */}
        <div className="flex items-center gap-2">
          <button className="w-7 h-7 rounded-md bg-white dark:bg-slate-700 flex items-center justify-center hover:scale-110 transition-transform">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8.62875 12.0169C9.79875 14.3162 11.6838 16.2012 13.9831 17.3712L15.7706 15.5837C15.9981 15.3562 16.315 15.2913 16.5994 15.3806C17.5094 15.6813 18.4844 15.8438 19.5 15.8438C19.7155 15.8438 19.9222 15.9294 20.0745 16.0817C20.2269 16.2341 20.3125 16.4408 20.3125 16.6562V19.5C20.3125 19.7155 20.2269 19.9222 20.0745 20.0745C19.9222 20.2269 19.7155 20.3125 19.5 20.3125C15.8367 20.3125 12.3234 18.8573 9.73309 16.2669C7.14274 13.6766 5.6875 10.1633 5.6875 6.5C5.6875 6.28451 5.7731 6.07785 5.92548 5.92548C6.07785 5.7731 6.28451 5.6875 6.5 5.6875H9.34375C9.55924 5.6875 9.7659 5.7731 9.91827 5.92548C10.0706 6.07785 10.1562 6.28451 10.1562 6.5C10.1562 7.51562 10.3187 8.49063 10.6194 9.40063C10.7087 9.685 10.6437 10.0019 10.4162 10.2294L8.62875 12.0169Z" fill="#22AD5C" />
            </svg>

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
