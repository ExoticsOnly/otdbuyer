"use client";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { pricingData } from "@/pricing/dealer/pricingData";
import { Price } from "@/types/priceItem";
import ModalCloseButton from "@/components/Common/Modals/ModalCloseButton";
import Image from "next/image";
import axios from "axios";

export default function UpdateSubscriptionModal({ showModal, setShowModal }: any) {
  const [currentPriceId, setCurrentPriceId] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchSubscription = async () => {
    try {
      const res = await axios.get(`/api/stripe/dealer/subscription/get`);
      setCurrentPriceId(res.data.subscription.items.data[0].price.id);
    } catch (err: any) {
      console.error("Failed to fetch subscription:", err);
    }
  };

  const handleChangePlan = async (newPriceId: string) => {
    setLoading(true);
    try {
      await axios.post(`/api/stripe/dealer/subscription/update`, { newPriceId });
      toast.success("Subscription updated successfully");
      setShowModal(false);
      window.location.reload();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to update subscription");
    } finally {
      setLoading(false);
    }
  };

  const divRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchSubscription();

    const handleClickOutside = (event: MouseEvent) => {
      if (divRef.current && !divRef.current.contains(event.target as Node)) {
        setShowModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return showModal ? (
    <div className="fixed left-0 top-0 z-9999 flex h-screen w-full items-center justify-center bg-black/90 px-4 py-4">
      <div
        ref={divRef}
        className="w-full max-w-5xl max-h-[95vh] bg-white dark:bg-gray-dark rounded-2xl relative shadow-xl flex flex-col"
      >
        <ModalCloseButton closeModal={setShowModal} />

        {/* Header */}
        <div className="flex-shrink-0 px-7 pt-7 md:px-8 md:pt-8">
          <h2 className="text-[26px] font-bold mb-4 text-[#424242] dark:text-white">
            Update Subscription
          </h2>
          <p className="text-[13px] md:text-sm text-gray-600 dark:text-gray-400 mb-5">
            Choose a plan that fits your needs. You can upgrade or downgrade at any time.
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-7 pb-7 md:px-8 md:pb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pricingData.map((plan: Price) => {
              const isCurrent = plan.priceId === currentPriceId;

              return (
                <div
                  key={plan.priceId}
                  className={`relative rounded-[16px] flex flex-col p-5 shadow-sm border transition-all hover:shadow-md min-h-[300px] ${
                    isCurrent
                      ? "bg-green-50 border-2 border-green-500 shadow-md dark:bg-green-900/20 dark:border-green-400"
                      : "bg-white dark:bg-gray-dark border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                  } ${
                    plan.active && !isCurrent
                      ? "ring-1 ring-[#008CFF]/40 ring-offset-1"
                      : ""
                  }`}
                >
                  {/* Current Plan Badge */}
                  {isCurrent && (
                    <div className="absolute right-3 top-3 bg-green-500 text-white px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-sm">
                      Current Plan
                    </div>
                  )}

                  {/* Popular Badge */}
                  {plan.active && !isCurrent && (
                    <div className="absolute right-3 top-3 bg-[#008CFF] text-white px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-sm">
                      Popular
                    </div>
                  )}

                  {/* Header */}
                  <div className="mb-4 flex items-center gap-3.5">
                    <div
                      className={`flex w-11 h-11 items-center justify-center rounded-xl transition-all ${
                        isCurrent ? "bg-green-500/20" : "bg-[#008CFF]/10"
                      }`}
                    >
                      <Image
                        src={plan.icon}
                        alt={plan.nickname}
                        width={24}
                        height={24}
                      />
                    </div>
                    <div>
                      <span
                        className={`block text-[12px] font-medium ${
                          isCurrent
                            ? "text-green-700 dark:text-green-300"
                            : "text-gray-500 dark:text-gray-400"
                        }`}
                      >
                        {plan.subtitle}
                      </span>
                      <h3
                        className={`text-[17px] font-bold ${
                          isCurrent
                            ? "text-green-800 dark:text-green-200"
                            : "text-[#424242] dark:text-white"
                        }`}
                      >
                        {plan.nickname}
                      </h3>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <h4
                      className={`text-[26px] font-bold leading-tight ${
                        isCurrent
                          ? "text-green-800 dark:text-green-200"
                          : "text-[#424242] dark:text-white"
                      }`}
                    >
                      ${plan.unit_amount}
                    </h4>
                    <span
                      className={`text-xs font-medium ${
                        isCurrent
                          ? "text-green-700 dark:text-green-300"
                          : "text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      /monthly
                    </span>
                  </div>

                  {/* Features */}
                  <div className="flex-1 mb-4">
                    <p
                      className={`text-xs font-semibold mb-2.5 ${
                        isCurrent
                          ? "text-green-800 dark:text-green-200"
                          : "text-[#424242] dark:text-white"
                      }`}
                    >
                      What's included:
                    </p>
                    <ul className="flex flex-col gap-2 text-[12px]">
                      {plan.includes.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className={`text-sm font-bold flex-shrink-0 mt-0.5 ${
                              isCurrent ? "text-green-600" : "text-[#008CFF]"
                            }`}
                          >
                            ✓
                          </span>
                          <span
                            className={`${
                              isCurrent
                                ? "text-green-900 dark:text-green-100"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Button */}
                  <div className="mt-auto">
                    {isCurrent ? (
                      <button
                        disabled
                        className="w-full bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200 py-2.5 rounded-full text-[12px] font-semibold cursor-not-allowed"
                      >
                        Current Plan
                      </button>
                    ) : (
                      <button
                        disabled={loading || !plan.priceId}
                        onClick={() => handleChangePlan(plan.priceId || "")}
                        className="w-full bg-[#008CFF] hover:bg-[#0077d9] text-white py-2.5 rounded-full text-[12px] font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Switching..." : "Switch to this Plan"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  ) : null;
}
