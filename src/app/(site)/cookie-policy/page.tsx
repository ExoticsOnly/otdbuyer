"use client";
import Script from "next/script";
import React from "react";

const CookiePolicyPage = () => (
    <div className="container mx-auto px-4 py-8">
        {/* @ts-ignore: 'name' is needed for Termly embed */}
        <div name="termly-embed" data-id="5b146f0a-a1d7-45fe-a1b6-611c77f452dc"></div>
        <Script
            id="termly-script"
            src="https://app.termly.io/embed-policy.min.js"
            strategy="afterInteractive"
        />
    </div>
);

export default CookiePolicyPage;
