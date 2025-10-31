import React from "react";
import Breadcrumb from "@/components/Common/Dashboard/Breadcrumb";
import AccountSettings from "@/components/User/AccountSettings";
import { Metadata } from "next";
import FindYouCar from "./find-your-car/page";

export const metadata: Metadata = {
	title: `User Dashboard - ${process.env.SITE_NAME}`,
	description: `This is User Dashboard page for ${process.env.SITE_NAME}`,
	// other discriptions
};

const page = () => {
	return (
		<>
			{/* <FindYouCar searchParams={{data: [], totalCount: 0, totalPages: 0}} /> */}
		</>
	);
};

export default page;
