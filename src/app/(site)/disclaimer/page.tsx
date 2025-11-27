"use client";
import Script from "next/script";
import React from "react";

const AnotherPolicyPage = () => (
    <div className="container mx-auto px-4 py-8">
        {/* @ts-ignore: 'name' is needed for Termly embed */}
        <div name="termly-embed" data-id="ea661261-7404-4e1e-a44e-79bc0a8a9fc3"></div>
        <Script
            id="termly-script"
            src="https://app.termly.io/embed-policy.min.js"
            strategy="afterInteractive"
        />
    </div>
);

export default AnotherPolicyPage;
