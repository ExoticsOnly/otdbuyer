import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { updateLeadStatus } from "@/app/actions/leads";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { setLeads } from "../../../../redux/leadsSlice";
import { formatDate } from "@/utils/format";
import toast from "react-hot-toast";

interface ContactModalProps {
    row: any;
    setShowContactModal: (show: boolean) => void;
}

const ContactModal = ({ row, setShowContactModal }: ContactModalProps) => {
    const dispatch = useAppDispatch();
    const leads = useAppSelector((state) => state.leads);
    const [isUpdating, setIsUpdating] = useState(false);

    const updateStatus = async () => {
        if (isUpdating || !row?.id) return;

        setIsUpdating(true);

        try {
            const updatedLead = await updateLeadStatus({
                leadId: row.id,
                status: "CONTACTED",
            });

            // Update Redux state
            let leadsCopy = JSON.parse(JSON.stringify(leads));
            const idx = leadsCopy.findIndex((lead: any) => lead.id === updatedLead.id);

            if (idx !== -1) {
                leadsCopy[idx] = {
                    ...updatedLead,
                    createdAt: formatDate(updatedLead.createdAt.toString()),
                };
                dispatch(setLeads(leadsCopy));
            }

            toast.success("Lead status updated to Contacted");
        } catch (error) {
            console.error("Error updating lead status:", error);
            toast.error("Failed to update lead status");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleEmailClick = async () => {
        if (row?.email) {
            const subject = encodeURIComponent(
                `Re: ${row.year || ""} ${row.make || ""} ${row.model || ""} Inquiry`
            );

            const body = encodeURIComponent(
                `Hi ${row.name || "there"},\n\nThank you for your interest in our ${row.year || ""} ${row.make || ""} ${row.model || ""}.\n\nBest regards`
            );

            // ✅ Gmail compose URL
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                row.email
            )}&su=${subject}&body=${body}`;

            window.open(gmailUrl, "_blank");

            // ✅ Update status to CONTACTED
            await updateStatus();
            
            // Close modal after a short delay
            setTimeout(() => {
                setShowContactModal(false);
            }, 500);
        }
    };

    const handleCallClick = async () => {
        if (row?.phone) {
            window.location.href = `tel:${row.phone}`;

            // ✅ Update status to CONTACTED
            await updateStatus();
            
            // Close modal after a short delay
            setTimeout(() => {
                setShowContactModal(false);
            }, 500);
        }
    };

    const handleTextClick = async () => {
        if (row?.phone) {
            const phoneNumber = row.phone.replace(/\D/g, '');
            const message = encodeURIComponent(
                `Hi ${row.name || "there"}, thank you for your interest in our ${row.year || ""} ${row.make || ""} ${row.model || ""}.`
            );
            window.location.href = `sms:${phoneNumber}${navigator.userAgent.includes('iPhone') ? '&' : '?'}body=${message}`;

            // ✅ Update status to CONTACTED
            await updateStatus();
            
            // Close modal after a short delay
            setTimeout(() => {
                setShowContactModal(false);
            }, 500);
        }
    };

    return (
        <Dialog open={true} onOpenChange={setShowContactModal}>
            <DialogContent
                className="max-w-2xl z-[100]"
                style={{
                    position: 'fixed',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    margin: 0,
                }}
            >
                <DialogHeader>
                    <DialogTitle className="text-2xl">Contact Lead</DialogTitle>
                    <DialogDescription className="text-base">
                        Choose your preferred method to reach out to {row?.name || "this lead"}.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Lead Information Card */}
                    <div className="rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 p-5 border border-gray-200 dark:border-gray-700">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold">
                                    Lead Name
                                </Label>
                                <p className="mt-1.5 text-lg font-semibold text-gray-900 dark:text-white">
                                    {row?.name || "—"}
                                </p>
                            </div>

                            {(row?.year || row?.make || row?.model) && (
                                <div>
                                    <Label className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold">
                                        Vehicle Interest
                                    </Label>
                                    <p className="mt-1.5 text-lg font-semibold text-gray-900 dark:text-white">
                                        {`${row?.year || ""} ${row?.make || ""} ${row?.model || ""}`.trim() || "—"}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact Methods Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Email Card */}
                        <div
                            onClick={handleEmailClick}
                            className={`group relative overflow-hidden rounded-xl border-2 p-6 transition-all duration-200 ${
                                row?.email && !isUpdating
                                    ? "border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950 dark:to-gray-900 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-lg cursor-pointer"
                                    : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 opacity-50 cursor-not-allowed"
                            }`}
                        >
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className={`p-4 rounded-full ${
                                    row?.email
                                        ? "bg-blue-100 dark:bg-blue-900/50 group-hover:scale-110 transition-transform"
                                        : "bg-gray-200 dark:bg-gray-800"
                                }`}>
                                    <Mail className={`h-7 w-7 ${
                                        row?.email
                                            ? "text-blue-600 dark:text-blue-400"
                                            : "text-gray-400"
                                    }`} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-semibold text-gray-900 dark:text-white">
                                        Email
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 break-all">
                                        {row?.email || "Not provided"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Call Card */}
                        <div
                            onClick={handleCallClick}
                            className={`group relative overflow-hidden rounded-xl border-2 p-6 transition-all duration-200 ${
                                row?.phone && !isUpdating
                                    ? "border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-white dark:from-green-950 dark:to-gray-900 hover:border-green-400 dark:hover:border-green-600 hover:shadow-lg cursor-pointer"
                                    : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 opacity-50 cursor-not-allowed"
                            }`}
                        >
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className={`p-4 rounded-full ${
                                    row?.phone
                                        ? "bg-green-100 dark:bg-green-900/50 group-hover:scale-110 transition-transform"
                                        : "bg-gray-200 dark:bg-gray-800"
                                }`}>
                                    <Phone className={`h-7 w-7 ${
                                        row?.phone
                                            ? "text-green-600 dark:text-green-400"
                                            : "text-gray-400"
                                    }`} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-semibold text-gray-900 dark:text-white">
                                        Call
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {row?.phone || "Not provided"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Text Card */}
                        <div
                            onClick={handleTextClick}
                            className={`group relative overflow-hidden rounded-xl border-2 p-6 transition-all duration-200 ${
                                row?.phone && !isUpdating
                                    ? "border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-white dark:from-purple-950 dark:to-gray-900 hover:border-purple-400 dark:hover:border-purple-600 hover:shadow-lg cursor-pointer"
                                    : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 opacity-50 cursor-not-allowed"
                            }`}
                        >
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className={`p-4 rounded-full ${
                                    row?.phone
                                        ? "bg-purple-100 dark:bg-purple-900/50 group-hover:scale-110 transition-transform"
                                        : "bg-gray-200 dark:bg-gray-800"
                                }`}>
                                    <MessageSquare className={`h-7 w-7 ${
                                        row?.phone
                                            ? "text-purple-600 dark:text-purple-400"
                                            : "text-gray-400"
                                    }`} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-semibold text-gray-900 dark:text-white">
                                        Text
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {row?.phone || "Not provided"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setShowContactModal(false)}
                        className="w-full"
                        disabled={isUpdating}
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ContactModal;
