"use client";
import Script from "next/script";
import React from "react";

const YetAnotherPolicyPage = () => (
    <div className="container mx-auto px-4 py-8">
        {/* @ts-ignore: 'name' is needed for Termly embed */}
        <div name="termly-embed" data-id="408f1b42-6818-4a2e-9e22-ed8af9c58d95"></div>
        <Script
            id="termly-script"
            src="https://app.termly.io/embed-policy.min.js"
            strategy="afterInteractive"
        />
    </div>
);

export default YetAnotherPolicyPage;
