import Breadcrumb from "@/components/Common/Dashboard/Breadcrumb";
import React from "react";
import { Metadata } from "next";
import Notification from "@/components/Common/Notification";
import MessageNotifications from "@/components/Common/MessageNotifications";

export const metadata: Metadata = {
    title: `Notifications - ${process.env.SITE_NAME}`,
    description: `Notifications Description`,
};

const NotificationPage = () => {
    const data = [1, 2, 3, 4, 5, 6, 7];

    return (
        <>
            <Breadcrumb pageTitle='Notifications' />
            
            {/* 🔔 Message Notifications Section */}
            <MessageNotifications />
            
            {/* Regular Notifications */}
            {/* <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4 dark:text-white">Other Notifications</h3>
                {data?.map((data) => <Notification key={data} />)}
            </div> */}
        </>
    );
};

export default NotificationPage;
