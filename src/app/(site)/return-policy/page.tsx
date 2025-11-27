"use client";
import Script from "next/script";
import React from "react";

const PolicyPage = () => (
    <div className="container mx-auto px-4 py-8">
        {/* @ts-ignore: 'name' is needed for Termly embed */}
        <div name="termly-embed" data-id="77f0e727-9a17-4c91-8437-0e876e6cc517"></div>
        <Script
            id="termly-script"
            src="https://app.termly.io/embed-policy.min.js"
            strategy="afterInteractive"
        />
    </div>
);

export default PolicyPage;
