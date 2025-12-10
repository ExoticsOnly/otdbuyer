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
            <Breadcrumb pageTitle='Account Settings' />

            <div className='flex flex-wrap gap-11 lg:flex-nowrap'>
                <EditProfile />
                <PasswordChange />
                <ManageSubscription />
            </div>

            {/* ✅ Show Messenger & WhatsApp Settings */}
            <div className="mt-11 flex flex-wrap gap-11 lg:flex-nowrap">
                <FacebookSettings />
                <WhatsappSettings />
            </div>
        </section>
    );
}
