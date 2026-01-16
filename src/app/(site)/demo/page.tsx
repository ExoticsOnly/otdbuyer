"use client";

import { InlineWidget } from "react-calendly";

const DemoPage = () => {
  return (
    <div className="bg-white dark:bg-[#282828] min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        {/* <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#070708] dark:text-[#FFFFFF] mb-4">
            Request a Demo
          </h1>
          <p className="text-lg sm:text-xl text-[#424242] dark:text-[#D1D1D1]">
            Book a time that works best for you
          </p>
        </div> */}

        <InlineWidget
          url="https://calendly.com/admin-outthedoor/30min"
          styles={{ 
            height: "1000px", 
            minWidth: "320px" 
          }}
          pageSettings={{
            hideEventTypeDetails: false,
            hideLandingPageDetails: false,
          }}
        />
      </div>
    </div>
  );
};

export default DemoPage;
