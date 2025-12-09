"use client";
import { useState } from "react";
import axios from "axios";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import ModalCloseButton from "@/components/Common/Modals/ModalCloseButton";

export default function CancelSubscriptionModal({ showModal, setShowModal }: any) {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [confirmText, setConfirmText] = useState("");

    const handleCancel = async () => {
        if (confirmText.toLowerCase() !== "cancel") {
            toast.error("Please type 'CANCEL' to confirm");
            return;
        }

        setLoading(true);
        try {
            await axios.post(
                `/api/stripe/dealer/subscription/cancel`,
                {}
            );
            toast.success("Subscription cancelled successfully");
            setShowModal(false);
            window.location.reload();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Failed to cancel subscription");
        } finally {
            setLoading(false);
        }
    };

    return showModal ? (
        <div className="fixed left-0 top-0 z-9999 flex h-screen w-full items-center justify-center bg-black/90 px-4 py-4">
            <div className="w-full max-w-md bg-white dark:bg-gray-dark rounded-2xl shadow-xl p-8 relative">
                <ModalCloseButton closeModal={setShowModal} />
                
                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto mb-6 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center">
                        <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-[#424242] dark:text-white mb-2">Cancel Subscription</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Are you sure? This action cannot be undone. You will lose access to premium features.
                    </p>
                </div>

                <div className="space-y-4 mb-8">
                    <input
                        type="text"
                        placeholder="Type 'CANCEL' to confirm"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#008CFF] focus:border-transparent"
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => setShowModal(false)}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 py-3 px-6 rounded-lg font-medium transition-colors"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCancel}
                        disabled={loading || confirmText.toLowerCase() !== "cancel"}
                        className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-medium transition-colors"
                    >
                        {loading ? "Cancelling..." : "Confirm Cancel"}
                    </button>
                </div>
            </div>
        </div>
    ) : null;
}
