import { Price } from "@/types/priceItem";

export const pricingData: Price[] = [
  {
    priceId: process.env.NEXT_PUBLIC_DEALER_BASIC_PRICE_ID || "",
    unit_amount: 499,
    nickname: "Basic",
    description:
      "Lorem ipsum dolor sit amet dolorol met conse ctetur adipiscing elit.",
    subtitle: "For individuals",
    includes: [
      "Access to analytics dashboard",
      "OutTheDoor pricing",
      "Basic lead generation",
      "0-20 active listing",
    ],
    link: "https://buy.stripe.com/test_eVq14ngK8cjSccq8LIasg00",
    icon: `/images/pricing/pricing-icon-01.svg`,
  },
  {
    priceId: process.env.NEXT_PUBLIC_DEALER_STANDARD_PRICE_ID || "",
    unit_amount: 999,
    nickname: "Standard",
    description:
      "Lorem ipsum dolor sit amet dolorol met conse ctetur adipiscing elit.",
    subtitle: "For startups",
    includes: [
      "Access to analytics dashboard",
      "Enhanced OutTheDoor pricing",
      "Priority lead generation",
      "Basic customer support",
      "21-50 active listing",
    ],
    link: "https://buy.stripe.com/test_14AcN58dC5Vu1xM1jgasg01",
    icon: `/images/pricing/pricing-icon-02.svg`,
    icon2: `/images/pricing/pricing-icon-02-2.svg`,
    active: true,
  },
  {
    priceId: process.env.NEXT_PUBLIC_DEALER_PROFESSIONAL_PRICE_ID || "",
    unit_amount: 1999,
    nickname: "Professional",
    description:
      "Lorem ipsum dolor sit amet dolorol met conse ctetur adipiscing elit.",
    subtitle: "For big companies",
    includes: [
      "Access to analytics dashboard",
      "Advanced out-the-door pricing",
      "Premium lead generation",
      "Priority customer support",
      "51-99 active listing",
    ],
    link: "https://buy.stripe.com/test_7sY9AT79y0Ba7Wa4vsasg02",
    icon: `/images/pricing/pricing-icon-03.svg`,
  },
];
