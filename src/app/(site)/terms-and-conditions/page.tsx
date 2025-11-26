"use client";
import Script from "next/script";
import React from "react";

const CustomPolicyPage = () => (
    <div className="container mx-auto px-4 py-8">
        {/* @ts-ignore: 'name' is needed for Termly embed */}
        <div name="termly-embed" data-id="c1c47e7f-ee9a-4f20-b329-7a7f965d0392"></div>
        <Script
            id="termly-script"
            src="https://app.termly.io/embed-policy.min.js"
            strategy="afterInteractive"
        />
    </div>
);

export default CustomPolicyPage;
