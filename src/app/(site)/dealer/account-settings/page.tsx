"use client"
import Breadcrumb from "@/components/Common/Dashboard/Breadcrumb";
import EditProfile from "@/components/User/AccountSettings/EditProfile";
import PasswordChange from "@/components/User/AccountSettings/PasswordChange";
import ManageSubscription from "@/components/User/AccountSettings/ManageSubscription";
import FacebookSettings from "@/components/User/AccountSettings/FacebookSettings";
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

            {/* ✅ Show Facebook Settings for both DEALER and USER roles */}
            <div className="mt-11">
                <FacebookSettings />
            </div>
        </section>
    );
}
