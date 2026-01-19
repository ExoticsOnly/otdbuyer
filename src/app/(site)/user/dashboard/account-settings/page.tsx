"use client"
import Breadcrumb from "@/components/Common/Dashboard/Breadcrumb";
import EditProfile from "@/components/User/AccountSettings/EditProfile";
import PasswordChange from "@/components/User/AccountSettings/PasswordChange";
import ManageSubscription from "@/components/User/AccountSettings/ManageSubscription";
import FacebookSettings from "@/components/User/AccountSettings/FacebookSettings";
import WhatsappSettings from "@/components/User/AccountSettings/WhatsappSettings";
import { useSession } from "next-auth/react";

export default function AccountSettingsPage() {
    const { data: session } = useSession();
    const role = session?.user?.role;

    return (
        <section className="pt-10">
            {/* <Breadcrumb pageTitle='Account Settings' /> */}

            {/* Row 1: Edit Profile & Password Change */}
            <div className='flex flex-wrap gap-11 mb-11'>
                <EditProfile />
                <PasswordChange />
            </div>

            {/* Row 2: Facebook Settings & WhatsApp Settings */}
            <div className='flex flex-wrap gap-11 mb-11'>
                <FacebookSettings />
                <WhatsappSettings />
            </div>

            {/* Row 3: Manage Subscription (if needed) */}
            {/* <div className='flex flex-wrap gap-11'>
                <ManageSubscription />
            </div> */}
        </section>
    );
}
