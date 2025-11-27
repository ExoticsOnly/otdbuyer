// components/ContactSellerModal.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";

type ContactSellerModalProps = {
    isOpen: boolean;
    onClose: () => void;
    dealerName?: string;
    listingId: string | number;  // required now
};

const ContactSellerModal = ({
    isOpen,
    onClose,
    dealerName,
    listingId,
}: ContactSellerModalProps) => {
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        note: "",
    });
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    const handleSubmit = async () => {
        try {
            setIsSubmitting(true);

            const response = await fetch("/api/leads", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    type: "MESSAGE",
                    name: formData.name,
                    phone: formData.phone,
                    email: formData.email,
                    note: formData.note,
                    listingId,         
                    status: "NEW",
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to send message");
            }

            setShowSuccessModal(true);
        } catch (error) {
            console.error("Error sending message:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSuccessClose = () => {
        setShowSuccessModal(false);
        setFormData({ name: "", phone: "", email: "", note: "" });
        onClose();
    };

    const isFormValid = !!formData.name && !!formData.phone && !!formData.email;

    return (
        <>
            {/* Contact Form Modal */}
            <Dialog open={isOpen && !showSuccessModal} onOpenChange={onClose} modal={true}>
                <DialogContent className="max-w-[670px] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700">
                    {/* Header */}
                    <DialogHeader className="px-8 pt-6 pb-0">
                        <div className="flex flex-row justify-between items-start gap-2">
                            <div className="flex flex-col items-start gap-0.5">
                                <DialogTitle className="text-[28px] font-bold leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-slate-50">
                                    Contact Seller
                                </DialogTitle>
                                <DialogDescription className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-slate-400 opacity-80">
                                    Send the seller your query
                                </DialogDescription>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity"
                            >
                                <X className="w-6 h-6 text-[#1C274C] dark:text-slate-400" />
                            </button>
                        </div>
                    </DialogHeader>

                    {/* Form Content */}
                    <div className="px-8 py-10 flex flex-col gap-4">
                        {/* Name Input */}
                        <div className="flex flex-col gap-2.5">
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Name
                            </label>
                            <Input
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                placeholder="Your Name"
                                className="h-[46px] px-[22px] py-3 bg-white dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-700 rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-slate-100 placeholder:text-[#B1B1B1] dark:placeholder:text-slate-500 focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
                            />
                        </div>

                        {/* Phone Input */}
                        <div className="flex flex-col gap-2.5">
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Phone
                            </label>
                            <Input
                                value={formData.phone}
                                onChange={(e) =>
                                    setFormData({ ...formData, phone: e.target.value })
                                }
                                placeholder="Your Phone"
                                className="h-[46px] px-[22px] py-3 bg-white dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-700 rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-slate-100 placeholder:text-[#B1B1B1] dark:placeholder:text-slate-500 focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
                            />
                        </div>

                        {/* Email Input */}
                        <div className="flex flex-col gap-2.5">
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Email
                            </label>
                            <Input
                                type="email"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({ ...formData, email: e.target.value })
                                }
                                placeholder="Your Email"
                                className="h-[46px] px-[22px] py-3 bg-white dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-700 rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-slate-100 placeholder:text-[#B1B1B1] dark:placeholder:text-slate-500 focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
                            />
                        </div>

                        {/* Note Textarea */}
                        <div className="flex flex-col gap-2.5">
                            <label className="text-base font-normal leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Note
                            </label>
                            <Textarea
                                value={formData.note}
                                onChange={(e) =>
                                    setFormData({ ...formData, note: e.target.value })
                                }
                                placeholder="Your Message"
                                className="h-[186px] p-5 bg-[#F7F7F7] dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-700 rounded-lg text-base leading-6 tracking-[-0.16px] text-slate-900 dark:text-slate-100 placeholder:text-[#B1B1B1] dark:placeholder:text-slate-500 resize-none focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <DialogFooter className="px-8 pb-8">
                        <Button
                            onClick={handleSubmit}
                            disabled={!isFormValid || isSubmitting}
                            className="w-full h-12 bg-[#008CFF] hover:bg-[#0077DD] text-white text-base font-medium leading-6 tracking-[-0.2px] rounded-[30px] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Sending..." : "Send Message"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Success Modal */}
            <Dialog open={showSuccessModal} onOpenChange={handleSuccessClose} modal={true}>
                <DialogContent className="max-w-[378px] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700">
                    <div className="flex flex-col items-start p-6 pb-8 gap-10">
                        <div className="flex flex-col justify-center items-center gap-0.5 w-full">
                            <h2 className="text-[28px] font-bold leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-slate-50 text-center">
                                Thank You
                            </h2>
                            <p className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-slate-400 opacity-80 text-center">
                                Your Message has Sent
                            </p>
                        </div>

                        <Button
                            onClick={handleSuccessClose}
                            className="w-full h-12 bg-[#22AD5C] hover:bg-[#1e9950] dark:bg-[#22AD5C] dark:hover:bg-[#1e9950] text-white text-base font-medium leading-6 tracking-[-0.2px] rounded-[30px]"
                        >
                            Okay
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default ContactSellerModal;
