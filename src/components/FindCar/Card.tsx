import Link from "next/link";
import { Gauge, Fuel, MapPin, Repeat } from "lucide-react";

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
  // ✅ Add user data
  user?: {
    facebookPageId?: string | null;
    name?: string | null;
    phone?: string | null;
  } | null;
}

const Card = ({
  id,
  listingPrice,
  mileage,
  model,
  otdPrice,
  year,
  images,
  make,
  user,
}: ICard) => {
  const thumbnailS3 = images && images.length > 0 ? images[0] : "";

  // ✅ Function to handle Messenger click
  const handleMessengerClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user?.facebookPageId) {
      console.log("No Facebook Page ID configured");
      return;
    }

    // Create pre-filled message with listing details
    const listingInfo = `${year} ${make} ${model}`;
    const message = `I'm interested in this listing:\n${listingInfo}\nListing Price: $${(listingPrice || 0).toLocaleString()}\nOTD Price: $${(otdPrice || 0).toLocaleString()}\n\nIs this available?`;
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Facebook Messenger m.me link with pre-filled text
    const messengerUrl = `https://m.me/${user.facebookPageId}?text=${encodedMessage}`;
    
    // Open in new tab
    window.open(messengerUrl, '_blank');
  };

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
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (user?.phone) {
                window.location.href = `tel:${user.phone}`;
              } else {
                console.log("No phone number available");
              }
            }}
            title={user?.phone ? `Call ${user.phone}` : "No phone available"}
          >
            <svg className="w-4 h-4 text-black dark:text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
            </svg>
          </div>

          {/* Message Button */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log("Message clicked");
            }}
            title="Send message"
          >
            <svg className="w-4 h-4 text-black dark:text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
            </svg>
          </div>

          {/* ✅ Facebook Messenger Button - Only show if facebookPageId exists */}
          {user?.facebookPageId && (
            <div
              className="w-8 h-8 rounded-full bg-[#0084FF] hover:bg-[#006BD6] flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
              onClick={handleMessengerClick}
              title="Chat on Messenger"
            >
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.5 2 2 6.14 2 11.25c0 2.88 1.42 5.45 3.65 7.15V22l3.45-1.89c.92.25 1.89.39 2.9.39 5.5 0 10-4.14 10-9.25S17.5 2 12 2zm1.03 12.41l-2.49-2.65-4.87 2.65 5.36-5.69 2.55 2.65 4.81-2.65-5.36 5.69z"/>
              </svg>
            </div>
          )}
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
