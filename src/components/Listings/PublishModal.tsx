import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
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
            const response = await fetch('/api/v1/listing', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: row.id,
                    status: "published",
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to publish listing');
            }

            await getAndSetListings({
                page: currentPage,
                search,
                searchKeys,
                sortBy,
            });

            setActiveRow(undefined);
            setShowPublishModal(false);

            dispatchNotification({
                message: "Listing published successfully!",
                type: "SUCCESS",
            });
        } catch (error) {
            console.error("Error publishing listing:", error);
            dispatchNotification({
                message: "Failed to publish listing",
                type: "ERROR",
            });
        } finally {
            setIsPublishing(false);
        }
    };

    return (
        <Dialog open={true} onOpenChange={setShowPublishModal}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader className="text-center">
                    <DialogTitle>Publish Car Listing</DialogTitle>
                    <DialogDescription>
                        Make this car listing visible to potential buyers.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="flex-col gap-2 sm:flex-col">
                    <Button onClick={onClick} disabled={isPublishing} className="w-full">
                        {isPublishing ? "Publishing..." : "Publish"}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => setShowPublishModal(false)}
                        disabled={isPublishing}
                        className="w-full"
                    >
                        Cancel
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default PublishModal;
