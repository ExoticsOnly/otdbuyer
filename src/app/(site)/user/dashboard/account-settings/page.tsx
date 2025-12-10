"use client"
import Breadcrumb from "@/components/Common/Dashboard/Breadcrumb";
import EditProfile from "@/components/User/AccountSettings/EditProfile";
import PasswordChange from "@/components/User/AccountSettings/PasswordChange";
import ManageSubscription from "@/components/User/AccountSettings/ManageSubscription";
// import { Metadata } from "next";
import { useSession } from "next-auth/react";
import FacebookSettings from "@/components/User/AccountSettings/FacebookSettings";

// export const metadata: Metadata = {
// 	title: `Account Settings - ${process.env.SITE_NAME}`,
// 	description: `Account Settings Description`,
// };

export default function AccountSettingsPage() {
    const { data: session } = useSession();
    const role = session?.user?.role;

    return (
        <section className="pt-10">
            <Breadcrumb pageTitle='Account Settings' />

            <div className='flex flex-wrap gap-11 lg:flex-nowrap'>
                <EditProfile />

                {/* Show ManageSubscription for DEALER role or specific conditions */}


                <PasswordChange />

            <FacebookSettings />
                {/* <ManageSubscription /> */}
            </div>
        </section>
    );
}
