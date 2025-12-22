import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { IListing } from "@/types/listings";
import { dispatchNotification } from "@/app/(site)/api";

interface PublishModalProps {
    row: IListing;
    setActiveRow: (value: IListing | undefined) => void;
    setShowPublishModal: (value: boolean) => void;
    getAndSetListings: (params: any) => Promise<void>;
    currentPage: number;
    search: string;
    searchKeys: string[];
    sortBy: Record<string, any>;
}

const PublishModal = ({
    row,
    setActiveRow,
    setShowPublishModal,
    getAndSetListings,
    currentPage,
    search,
    searchKeys,
    sortBy,
}: PublishModalProps) => {
    const [isPublishing, setIsPublishing] = useState(false);

    const onClick = async () => {
        setIsPublishing(true);

        try {
            // Step 1: Resume the Stripe subscription
            const subscriptionResponse = await fetch('/api/stripe/subscription/pause', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    listingId: row.id,
                    action: "resume",
                }),
            });

            if (!subscriptionResponse.ok) {
                const errorData = await subscriptionResponse.json();
                throw new Error(errorData.error || 'Failed to resume subscription');
            }

            // Step 2: Update the listing status
            const listingResponse = await fetch('/api/v1/listing', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: row.id,
                    status: "published",
                }),
            });

            if (!listingResponse.ok) {
                throw new Error('Failed to publish listing');
            }

            // Refresh listings
            await getAndSetListings({
                page: currentPage,
                search,
                searchKeys,
                sortBy,
            });

            setActiveRow(undefined);
            setShowPublishModal(false);

            dispatchNotification({
                message: "Listing and subscription resumed successfully!",
                type: "SUCCESS",
            });
        } catch (error) {
            console.error("Error publishing listing:", error);
            dispatchNotification({
                message: error instanceof Error ? error.message : "Failed to publish listing",
                type: "ERROR",
            });
        } finally {
            setIsPublishing(false);
        }
    };

    return (
        <Dialog open={true} onOpenChange={setShowPublishModal}>
            <DialogContent className="sm:max-w-md dark:bg-background dark:border-[#424242]">
                <DialogHeader className="text-center">
                    <DialogTitle className="dark:text-white">Publish Car Listing</DialogTitle>
                    <DialogDescription className="dark:text-[#B1B1B1]">
                        This will resume the listing and restart billing for the subscription.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-2">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <p className="text-sm font-medium dark:text-slate-200">
                            {row.year} {row.make} {row.model}
                        </p>
                        {row.vin && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                VIN: {row.vin}
                            </p>
                        )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                        Note: Your subscription will resume and billing will continue from now.
                    </p>
                </div>

                <div className="flex flex-col gap-3 w-full">
                    <Button
                        onClick={onClick}
                        disabled={isPublishing}
                        className="w-full h-12 bg-[#22AD5C] hover:bg-[#1e9950] text-white disabled:opacity-50 rounded-full"
                    >
                        {isPublishing ? "Publishing..." : "Publish Listing"}
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() => setShowPublishModal(false)}
                        disabled={isPublishing}
                        className="w-full h-12 dark:bg-[#282828] dark:border-[#424242] dark:text-white dark:hover:bg-[#333333] rounded-full"
                    >
                        Cancel
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default PublishModal;
