import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ThankYouClient from "./ThankYouClient";


export const metadata: Metadata = {
  title: `Thank You - ${process.env.SITE_NAME}`,
  description: `This is Thank You page for ${process.env.SITE_NAME}`,
  // other descriptions
};


export default function ThankYouPage() {
  return (
    <section className="px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8 lg:py-28 dark:bg-[#282828] min-h-screen">
      <Suspense fallback={
        <div className="flex items-center justify-center">
          <div className="text-lg text-gray-600 dark:text-gray-400">Loading...</div>
        </div>
      }>
        <ThankYouClient />
      </Suspense>
    </section>
  );
}
