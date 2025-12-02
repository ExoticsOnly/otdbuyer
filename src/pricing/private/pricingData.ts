import { Price } from "@/types/priceItem";

export const pricingData: Price[] = [
  {
    priceId: process.env.NEXT_PUBLIC_HOST_PRIVATE_LISTINGS_PRICE_ID || "",
    unit_amount: 10,
    nickname: "",
    description: "Make your listing visible to buyers for a month.",
    subtitle: "Host Your Listing",
    includes: [
      "Active on Listings",
      "1 month boost",
      "Reach hundreds of potential buyers",
    ],
    link: "https://buy.stripe.com/test_28E28r9hGdnWa4ibXUasg03",
    icon: `/images/pricing/pricing-icon-01.svg`,
  },
];
