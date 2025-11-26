"use client"
import Script from "next/script";
import React from "react";

const PrivacyPolicyPage = () => (
  <div className="container mx-auto px-4 py-8">
    <div
      // @ts-ignore: 'name' is needed for Termly embed
      name="termly-embed"
      data-id="04c104ef-2deb-40b7-aef2-9c3a7ecaf5ac"></div>
    <Script
      id="termly-script"
      src="https://app.termly.io/embed-policy.min.js"
      strategy="afterInteractive"
    />
  </div>
);

export default PrivacyPolicyPage;
