"use client";

import React from "react";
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
  isLiked?: boolean;
  calculatedDistance?: number;
  mpg?: number | null;
  condition?: string | null;

  // NEW: Tax calculation properties
  salesTax?: number | null;
  registrationFee?: number | null;
  taxBreakdown?: {
    city?: string | null;
    county?: string | null;
    state?: string | null;
    cityTaxRate?: number;
    countyTaxRate?: number;
    stateTaxRate?: number;
    combinedTaxRate?: number;
  } | null;

  user?: {
    facebookPageId?: string | null;
    whatsappBusinessNumber?: string | null;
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
  fuelType,
  transmission,
  calculatedDistance,
  mpg,
  salesTax,           // NEW
  registrationFee,    // NEW
  taxBreakdown,       // NEW
}: ICard) => {
  const thumbnailS3 = images && images.length > 0 ? images[0] : "";

  // Calculate OTD price if not provided (fallback)
  const displayOTDPrice = React.useMemo(() => {
    if (otdPrice) return otdPrice;

    // Fallback calculation if OTD price not provided
    if (listingPrice && salesTax !== undefined && registrationFee !== undefined && salesTax !== null && registrationFee !== null) {
      return listingPrice + salesTax + registrationFee;
    }

    return listingPrice || 0;
  }, [otdPrice, listingPrice, salesTax, registrationFee]);

  // ✅ Phone click handler
  const handlePhoneClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (user?.phone) {
      window.location.href = `tel:${user.phone}`;
    }
  };

  // ✅ SMS click handler
  const handleSMSClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (user?.phone) {
      const listingUrl = `${window.location.origin}/find-your-car/${id}`;
      const listingInfo = `${year} ${make} ${model}`;
      const message = `Hi! I'm interested in this listing:\n\n${listingInfo}\nListing Price: $${(listingPrice || 0).toLocaleString()}\nOTD Price: $${displayOTDPrice.toLocaleString()}\n\nView listing: ${listingUrl}\n\nIs this available?`;

      // Different URL schema for iOS vs Android
      const separator = /iPhone|iPad|iPod/.test(navigator.userAgent) ? "&" : "?";
      window.location.href = `sms:${user.phone}${separator}body=${encodeURIComponent(message)}`;
    }
  };

  // ✅ Messenger click handler
  const handleMessengerClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user?.facebookPageId) {
      console.log("No Facebook Page ID configured");
      return;
    }

    const listingUrl = `${window.location.origin}/find-your-car/${id}`;
    const listingInfo = `${year} ${make} ${model}`;
    const message = `I'm interested in this listing:\n\n${listingInfo}\nListing Price: $${(listingPrice || 0).toLocaleString()}\nOTD Price: $${displayOTDPrice.toLocaleString()}\n\nView listing: ${listingUrl}\n\nIs this available?`;

    const encodedMessage = encodeURIComponent(message);
    const messengerUrl = `https://m.me/${user.facebookPageId}?text=${encodedMessage}`;

    window.open(messengerUrl, "_blank");
  };

  // ✅ WhatsApp click handler
  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user?.whatsappBusinessNumber) {
      console.log("No WhatsApp Business Number configured");
      return;
    }

    const listingUrl = `${window.location.origin}/find-your-car/${id}`;
    const listingInfo = `${year} ${make} ${model}`;
    const message = `Hi! I'm interested in this listing:\n\n${listingInfo}\nListing Price: $${(listingPrice || 0).toLocaleString()}\nOTD Price: $${displayOTDPrice.toLocaleString()}\n\nView listing: ${listingUrl}\n\nIs this available?`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${user.whatsappBusinessNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="group flex flex-col bg-white dark:bg-[#282828] rounded-xl border border-[#E8E8E8] dark:border-[#424242] overflow-hidden transition-all duration-200 hover:shadow-lg w-full">
      {/* Image Container */}
      <Link href={`/find-your-car/${id}`}>
        <div className="relative w-full h-[240px] bg-gray-200 dark:bg-[#424242] overflow-hidden cursor-pointer">
          <img
            src={thumbnailS3}
            alt={`${model}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        </div>
      </Link>

      {/* Content Container */}
      <Link href={`/find-your-car/${id}`}>
        <div className="flex flex-col px-4 py-4 cursor-pointer">
          <div className="flex flex-col gap-0">
            <h2 className="text-base font-bold text-[#424242] dark:text-white leading-[18px] tracking-tight">
              {model}
            </h2>
            <p className="text-xs font-medium text-[#737373] dark:text-[#B1B1B1] leading-[14px] mt-[4px]">
              {(mileage || 0).toLocaleString()} miles
            </p>
          </div>

          <div className="flex flex-col gap-0 mt-[2px]">
            <p className="text-lg font-bold text-[#008CFF] dark:text-[#008CFF] leading-[18px] tracking-tight">
              ${displayOTDPrice.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-[#737373] dark:text-[#B1B1B1] leading-[13px] mt-[1px]">
              ${(listingPrice || 0).toLocaleString()} Listing Price
            </p>

            {/* NEW: Optional tax location indicator */}
            {taxBreakdown?.city && (
              <p className="text-[10px] font-normal text-[#999] dark:text-[#7A7A7A] leading-[12px] mt-[2px]">
                Tax for {taxBreakdown.city}, {taxBreakdown.state}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 mt-1">
            <div className="flex flex-col items-center gap-0">
              <Gauge className="w-6 h-6 text-[#737373] dark:text-[#B1B1B1] mb-0.5" />
              <span className="text-[10px] text-[#737373] dark:text-[#B1B1B1] leading-3">
                {mpg ? `${mpg} MPG` : '-'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-0">
              <Fuel className="w-6 h-6 text-[#737373] dark:text-[#B1B1B1] mb-0.5" />
              <span className="text-[10px] text-[#737373] dark:text-[#B1B1B1] leading-3">
                {fuelType || '-'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-0">
              <MapPin className="w-6 h-6 text-[#737373] dark:text-[#B1B1B1] mb-0.5" />
              <span className="text-[10px] text-[#737373] dark:text-[#B1B1B1] leading-3">
                {calculatedDistance != null && calculatedDistance !== Infinity
                  ? `${calculatedDistance.toFixed(1)} Mi`
                  : '-'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-0">
              <Repeat className="w-6 h-6 text-[#737373] dark:text-[#B1B1B1] mb-0.5" />
              <span className="text-[10px] text-[#737373] dark:text-[#B1B1B1] leading-3">
                {transmission || '-'}
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* Footer with Actions */}
      <div className="w-full bg-[#F7F7F7] dark:bg-[#282828] px-4 py-2 flex items-center justify-between border-t border-transparent dark:border-[#424242]">
        <div className="flex items-center gap-2">
          {/* Phone Button */}
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
            onClick={handlePhoneClick}
            title={user?.phone ? `Call ${user.phone}` : "No phone available"}
          >
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M8.62875 12.0169C9.79875 14.3162 11.6838 16.2012 13.9831 17.3712L15.7706 15.5837C15.9981 15.3562 16.315 15.2913 16.5994 15.3806C17.5094 15.6813 18.4844 15.8438 19.5 15.8438C19.7155 15.8438 19.9222 15.9294 20.0745 16.0817C20.2269 16.2341 20.3125 16.4408 20.3125 16.6562V19.5C20.3125 19.7155 20.2269 19.9222 20.0745 20.0745C19.9222 20.2269 19.7155 20.3125 19.5 20.3125C15.8367 20.3125 12.3234 18.8573 9.73309 16.2669C7.14274 13.6766 5.6875 10.1633 5.6875 6.5C5.6875 6.28451 5.7731 6.07785 5.92548 5.92548C6.07785 5.7731 6.28451 5.6875 6.5 5.6875H9.34375C9.55924 5.6875 9.7659 5.7731 9.91827 5.92548C10.0706 6.07785 10.1562 6.28451 10.1562 6.5C10.1562 7.51562 10.3187 8.49063 10.6194 9.40063C10.7087 9.685 10.6437 10.0019 10.4162 10.2294L8.62875 12.0169Z"
                fill="#22AD5C"
              />
            </svg>
          </div>

          {/* SMS/Message Button */}
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
            onClick={handleSMSClick}
            title={user?.phone ? `SMS ${user.phone}` : "No phone available"}
          >
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.07812 7.3125C5.07812 6.71991 5.31353 6.15158 5.73256 5.73256C6.15158 5.31353 6.71991 5.07812 7.3125 5.07812H18.6875C19.2801 5.07812 19.8484 5.31353 20.2674 5.73256C20.6865 6.15158 20.9219 6.71991 20.9219 7.3125V15.4375C20.9219 16.0301 20.6865 16.5984 20.2674 17.0174C19.8484 17.4365 19.2801 17.6719 18.6875 17.6719H9.71831C9.40956 17.6719 9.11788 17.8124 8.92531 18.0537L7.03219 20.4206C6.38381 21.2298 5.07812 20.7724 5.07812 19.7356V7.3125ZM8.32812 13C8.32812 12.8384 8.39233 12.6834 8.50661 12.5691C8.62089 12.4548 8.77588 12.3906 8.9375 12.3906H17.0625C17.2241 12.3906 17.3791 12.4548 17.4934 12.5691C17.6077 12.6834 17.6719 12.8384 17.6719 13C17.6719 13.1616 17.6077 13.3166 17.4934 13.4309C17.3791 13.5452 17.2241 13.6094 17.0625 13.6094H8.9375C8.77588 13.6094 8.62089 13.5452 8.50661 13.4309C8.39233 13.3166 8.32812 13.1616 8.32812 13ZM8.9375 9.14062C8.77588 9.14062 8.62089 9.20483 8.50661 9.31911C8.39233 9.43339 8.32812 9.58838 8.32812 9.75C8.32812 9.91162 8.39233 10.0666 8.50661 10.1809C8.62089 10.2952 8.77588 10.3594 8.9375 10.3594H13.8125C13.9741 10.3594 14.1291 10.2952 14.2434 10.1809C14.3577 10.0666 14.4219 9.91162 14.4219 9.75C14.4219 9.58838 14.3577 9.43339 14.2434 9.31911C14.1291 9.20483 13.9741 9.14062 13.8125 9.14062H8.9375Z"
                fill="#008CFF"
              />
            </svg>
          </div>

          {/* ✅ Facebook Messenger Button */}
          {user?.facebookPageId && (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
              onClick={handleMessengerClick}
              title="Chat on Messenger"
            >
              <svg width="20" height="20" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* ... messenger icon paths ... */}
              </svg>
            </div>
          )}

          {/* ✅ WhatsApp Button */}
          {user?.whatsappBusinessNumber && (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
              onClick={handleWhatsAppClick}
              title="Chat on WhatsApp"
            >
              <svg width="18" height="18" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* ... whatsapp icon paths ... */}
              </svg>
            </div>
          )}
        </div>

        <Link
          href={`/find-your-car/${id}`}
          className="ml-auto flex items-center gap-1.5 text-sm font-medium text-[#008CFF] dark:text-[#8ABEFF] hover:underline"
        >
          <span>View Details</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );
};

export default Card;
