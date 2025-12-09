"use client";
import React, { useState } from "react";
import Card from "@/components/Common/Dashboard/Card";
import UpdateSubscriptionModal from "./UpdateSubscriptionModal";
import CancelSubscriptionModal from "./CancelSubscriptionModal";

const ManageSubscription = () => {
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);

    return (
        <div className="w-full max-w-[525px]">
            <Card>
                <h3 className="mb-9 font-satoshi text-custom-2xl font-bold tracking-[-.5px] text-dark dark:text-white">
                    Manage Subscription
                </h3>
                
                <button
                    onClick={() => setShowUpdateModal(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-dark dark:bg-[#4e4e4e] hover:bg-[#848484] px-10 py-3.5 font-satoshi text-base font-medium tracking-[-.2px] text-white duration-300"
                >
                    Update Subscription
                </button>

                <div className="relative my-10">
                    <hr className="border-gray-300 dark:bg-[#282828]" />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-[#282828] px-4 text-gray-500 dark:text-gray-400">
                        Or
                    </span>
                </div>

                <button
                    onClick={() => setShowCancelModal(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 hover:bg-red-600 px-10 py-3.5 font-satoshi text-base font-medium tracking-[-.2px] text-white duration-300"
                >
                    Cancel Subscription
                </button>

                {showUpdateModal && (
                    <UpdateSubscriptionModal
                        showModal={showUpdateModal}
                        setShowModal={setShowUpdateModal}
                    />
                )}

                {showCancelModal && (
                    <CancelSubscriptionModal
                        showModal={showCancelModal}
                        setShowModal={setShowCancelModal}
                    />
                )}
            </Card>
        </div>
    );
};

export default ManageSubscription;
