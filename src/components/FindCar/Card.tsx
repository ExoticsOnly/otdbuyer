"use client";

import type React from "react";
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
  calculatedDistance?: number; // Add this line
  mpg?: number | null; // Add this line for MPG data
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
  fuelType,        // Add this
  transmission,    // Add this
  calculatedDistance, // Add this
  mpg,             // Add this
}: ICard) => {

  const thumbnailS3 = images && images.length > 0 ? images[0] : "";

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
      const message = `Hi! I'm interested in this listing:

${listingInfo}
Listing Price: $${(listingPrice || 0).toLocaleString()}
OTD Price: $${(otdPrice || 0).toLocaleString()}

View listing: ${listingUrl}

Is this available?`;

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
    const message = `I'm interested in this listing:

${listingInfo}
Listing Price: $${(listingPrice || 0).toLocaleString()}
OTD Price: $${(otdPrice || 0).toLocaleString()}

View listing: ${listingUrl}

Is this available?`;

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
    const message = `Hi! I'm interested in this listing:

${listingInfo}
Listing Price: $${(listingPrice || 0).toLocaleString()}
OTD Price: $${(otdPrice || 0).toLocaleString()}

View listing: ${listingUrl}

Is this available?`;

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
              ${(otdPrice || 0).toLocaleString()}
            </p>
            <p className="text-xs font-medium text-[#737373] dark:text-[#B1B1B1] leading-[13px] mt-[1px]">
              ${(listingPrice || 0).toLocaleString()} Listing Price
            </p>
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
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
                <g clip-path="url(#clip0_45307_63144)">
                  <rect x="-0.25" y="-0.486816" width="20" height="20" fill="url(#pattern0_45307_63144)" />
                </g>
                <defs>
                  <pattern id="pattern0_45307_63144" patternContentUnits="objectBoundingBox" width="1" height="1">
                    <use xlinkHref="#image0_45307_63144" transform="scale(0.00390625)" />
                  </pattern>
                  <clipPath id="clip0_45307_63144">
                    <rect width="19.5" height="19.5" fill="white" />
                  </clipPath>
                  <image id="image0_45307_63144" width="256" height="256" preserveAspectRatio="none" xlinkHref="data:image/png;base64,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" />
                </defs>
              </svg>

            </div>
          )}

          {/* ✅ WhatsApp Button */}
          {user?.whatsappBusinessNumber && (
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
              onClick={handleWhatsAppClick}
              title="Chat on WhatsApp"
            >

              <svg width="18" height="18" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clip-path="url(#clip0_45307_63136)">
                  <path d="M0.428125 10.3743C0.427656 12.1387 0.870156 13.8615 1.71156 15.38L0.347656 20.5683L5.44391 19.1761C6.85347 19.9756 8.43277 20.3945 10.0377 20.3946H10.0419C15.3399 20.3946 19.6527 15.903 19.6549 10.3822C19.6559 7.70693 18.6569 5.19133 16.8417 3.29872C15.0269 1.40628 12.6132 0.363526 10.0415 0.362305C4.74281 0.362305 0.430391 4.8537 0.428203 10.3743" fill="url(#paint0_linear_45307_63136)" />
                  <path d="M0.0835938 10.3711C0.0830469 12.199 0.541406 13.9834 1.41281 15.5563L0 20.9306L5.27898 19.4885C6.73352 20.3147 8.37117 20.7504 10.0376 20.751H10.0419C15.53 20.751 19.9977 16.0978 20 10.3794C20.0009 7.60802 18.9659 5.00199 17.0859 3.04158C15.2057 1.08142 12.7057 0.00113953 10.0419 0C4.55281 0 0.0857813 4.65256 0.0835938 10.3711ZM3.22742 15.2854L3.03031 14.9594C2.20172 13.5868 1.76437 12.0005 1.765 10.3717C1.76672 5.61864 5.47953 1.75163 10.045 1.75163C12.2559 1.7526 14.3337 2.65056 15.8966 4.27977C17.4593 5.90914 18.3192 8.07507 18.3187 10.3787C18.3166 15.1318 14.6037 18.9993 10.0419 18.9993H10.0386C8.5532 18.9985 7.09641 18.5829 5.82594 17.7975L5.52359 17.6107L2.39094 18.4664L3.22742 15.2854Z" fill="url(#paint1_linear_45307_63136)" />
                  <path d="M7.55156 6.03549C7.36516 5.60385 7.16898 5.59514 6.99172 5.58757C6.84656 5.58106 6.68062 5.58155 6.51484 5.58155C6.34891 5.58155 6.0793 5.64659 5.85141 5.90583C5.62328 6.16532 4.98047 6.79239 4.98047 8.06777C4.98047 9.34316 5.87211 10.5758 5.99641 10.7489C6.12086 10.9217 7.71773 13.6228 10.2468 14.6619C12.3487 15.5254 12.7764 15.3536 13.2326 15.3103C13.6888 15.2672 14.7048 14.6834 14.912 14.0781C15.1195 13.4728 15.1195 12.954 15.0573 12.8456C14.9951 12.7376 14.8291 12.6727 14.5803 12.5431C14.3315 12.4136 13.1081 11.7863 12.8801 11.6998C12.652 11.6134 12.4861 11.5702 12.3202 11.8298C12.1542 12.0889 11.6777 12.6727 11.5325 12.8456C11.3874 13.0189 11.2422 13.0405 10.9934 12.9108C10.7445 12.7807 9.94313 12.5073 8.99242 11.6243C8.25273 10.9371 7.75336 10.0886 7.6082 9.82901C7.46305 9.56984 7.59266 9.42935 7.71742 9.30018C7.82922 9.18403 7.96633 8.99747 8.09086 8.84616C8.21492 8.69476 8.25633 8.58675 8.3393 8.41387C8.42234 8.24082 8.38078 8.08942 8.31867 7.95976C8.25633 7.8301 7.77281 6.54804 7.55156 6.03549Z" fill="white" />
                </g>
                <defs>
                  <linearGradient id="paint0_linear_45307_63136" x1="965.711" y1="2020.96" x2="965.711" y2="0.362305" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#1FAF38" />
                    <stop offset="1" stop-color="#60D669" />
                  </linearGradient>
                  <linearGradient id="paint1_linear_45307_63136" x1="1000" y1="2093.06" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#F9F9F9" />
                    <stop offset="1" stop-color="white" />
                  </linearGradient>
                  <clipPath id="clip0_45307_63136">
                    <rect width="20" height="21" fill="white" />
                  </clipPath>
                </defs>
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
        <div />
      </div>
    </div>
  );
};

export default Card;
