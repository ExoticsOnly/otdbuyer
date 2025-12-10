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
      const separator = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?';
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

    window.open(messengerUrl, '_blank');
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

    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="group flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-[#E8E8E8] dark:border-slate-800 overflow-hidden transition-all duration-200 hover:shadow-lg w-full">
      {/* Image Container */}
      <Link href={`/find-your-car/${id}`}>
        <div className="relative w-full h-[240px] bg-gray-200 dark:bg-slate-700 overflow-hidden cursor-pointer">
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
            <h2 className="text-base font-bold text-[#424242] dark:text-slate-50 leading-[18px] tracking-tight">
              {model}
            </h2>
            <p className="text-xs font-medium text-[#737373] dark:text-slate-400 leading-[14px] mt-[4px]">
              {(mileage || 0).toLocaleString()} miles
            </p>
          </div>

          <div className="flex flex-col gap-0 mt-[2px]">
            <p className="text-lg font-bold text-[#008CFF] dark:text-blue-400 leading-[18px] tracking-tight">
              ${(otdPrice || 0).toLocaleString()}
            </p>
            <p className="text-xs font-medium text-[#737373] dark:text-slate-400 leading-[13px] mt-[1px]">
              ${(listingPrice || 0).toLocaleString()} Listing Price
            </p>
          </div>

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

      {/* Footer with Actions */}
      <div className="bg-[#F7F7F7] dark:bg-slate-800 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Phone Button */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
            onClick={handlePhoneClick}
            title={user?.phone ? `Call ${user.phone}` : "No phone available"}
          >
            <svg className="w-4 h-4 text-black dark:text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
            </svg>
          </div>

          {/* SMS/Message Button */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
            onClick={handleSMSClick}
            title={user?.phone ? `SMS ${user.phone}` : "No phone available"}
          >
            <svg className="w-4 h-4 text-black dark:text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
            </svg>
          </div>

          {/* ✅ Facebook Messenger Button */}
          {user?.facebookPageId && (
            <div
              className="w-6 h-6 mr-1.5 rounded-full bg-[#0084FF] hover:bg-[#006BD6] flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
              onClick={handleMessengerClick}
              title="Chat on Messenger"
            >
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.5 2 2 6.14 2 11.25c0 2.88 1.42 5.45 3.65 7.15V22l3.45-1.89c.92.25 1.89.39 2.9.39 5.5 0 10-4.14 10-9.25S17.5 2 12 2zm1.03 12.41l-2.49-2.65-4.87 2.65 5.36-5.69 2.55 2.65 4.81-2.65-5.36 5.69z" />
              </svg>
            </div>
          )}

          {/* ✅ WhatsApp Button */}
          {user?.whatsappBusinessNumber && (
            <div
              className="w-6 h-6 rounded-full bg-[#25D366] hover:bg-[#20BA5A] flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
              onClick={handleWhatsAppClick}
              title="Chat on WhatsApp"
            >
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
            </div>
          )}
        </div>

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
