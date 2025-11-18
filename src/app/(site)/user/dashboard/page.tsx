"use client"
import React from "react";
import Breadcrumb from "@/components/Common/Dashboard/Breadcrumb";
import AccountSettings from "@/components/User/AccountSettings";

// import { Metadata } from "next";
// import Listings from "./listings/page";
import { SessionProvider } from "next-auth/react";
import Listings from "./listings/page";

// export const metadata: Metadata = {
//     title: `User Dashboard - ${process.env.SITE_NAME}`,
//     description: `This is User Dashboard page for ${process.env.SITE_NAME}`,
//     // other discriptions
// };

const page = () => {
    return (
        <>
            {/* <Breadcrumb pageTitle='Account Settings' /> */}
            <SessionProvider>
                <Listings />
            </SessionProvider>
        </>
    );
};

export default page;
