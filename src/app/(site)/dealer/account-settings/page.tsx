"use client"
import Breadcrumb from "@/components/Common/Dashboard/Breadcrumb";
import EditProfile from "@/components/User/AccountSettings/EditProfile";
import PasswordChange from "@/components/User/AccountSettings/PasswordChange";
import ManageSubscription from "@/components/User/AccountSettings/ManageSubscription";
import FacebookSettings from "@/components/User/AccountSettings/FacebookSettings";
import WhatsappSettings from "@/components/User/AccountSettings/WhatsappSettings";
import DealerCenterSettings from "@/components/User/AccountSettings/DealerCenterSettings";
import EmailVerification from "@/components/User/AccountSettings/EmailVerification";
import { useSession } from "next-auth/react";




export default function AccountSettingsPage() {
    const { data: session } = useSession();
    const role = session?.user?.role;
    const status = session?.user?.status;




    // Check if email verification is pending
    const isEmailVerificationPending = 
        (role === "SALESPERSON" || role === "ADMIN") && 
        status === "Email Verification Pending";




    return (
        <section className="pt-10">
            {/* <Breadcrumb pageTitle='Account Settings' /> */}




            {/* Show Email Verification for SALESPERSON/ADMIN with pending status */}
            {isEmailVerificationPending && (
                <div className="mb-11 flex flex-wrap gap-11">
                    <EmailVerification />
                </div>
            )}




            {/* Regular Settings - Only show if email is verified or user is DEALER */}
            {!isEmailVerificationPending && (
                <>
                    {/* Edit Profile and Password Change - Same row, equal size */}
                    <div className='mb-11 flex flex-wrap gap-5 items-stretch'>
                        <div className="w-full max-w-[525px]">
                            <EditProfile />
                        </div>
                        <div className="w-full max-w-[525px]">
                            <PasswordChange />
                        </div>
                    </div>




                    {role === "DEALER" && (
                        <>
                            {/* Facebook, WhatsApp, and DealerCenter - Same row with horizontal scroll on mobile */}
                            <div className="mb-11 overflow-x-auto">
                                <div className="flex gap-5 min-w-min"> {/* Changed gap-11 to gap-5 and added min-w-min */}
                                    <FacebookSettings />
                                    <WhatsappSettings />
                                    <DealerCenterSettings />
                                </div>
                            </div>
                            
                            {/* Manage Subscription - Bottom */}
                            <div className="flex flex-wrap gap-11">
                                <ManageSubscription />
                            </div>
                        </>
                    )}
                </>
            )}
        </section>
    );
}
