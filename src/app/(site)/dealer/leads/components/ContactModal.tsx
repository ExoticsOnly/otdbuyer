"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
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
      const phoneNumber = row.phone.replace(/\D/g, "");
      const message = encodeURIComponent(
        `Hi ${row.name || "there"}, thank you for your interest in our ${row.year || ""} ${row.make || ""} ${row.model || ""}.`
      );
      window.location.href = `sms:${phoneNumber}${
        navigator.userAgent.includes("iPhone") ? "&" : "?"
      }body=${message}`;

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
      <DialogContent className="max-w-[700px] p-0 dark:bg-[#282828] dark:border-[#424242] flex flex-col">
        <div className="flex flex-col h-full">
          <DialogHeader className="flex-shrink-0 p-6 pb-4">
            <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white">
              Contact Lead
            </DialogTitle>
            <p className="font-satoshi text-sm text-[#6B7280] dark:text-[#B1B1B1] mt-2">
              Choose your preferred method to reach out to {row?.name || "this lead"}.
            </p>
          </DialogHeader>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-6">
            <div className="flex flex-col gap-4 pb-6">
              {/* Lead Information Card */}
              <div className="flex flex-col gap-3 p-4 bg-[#F9FAFB] dark:bg-[#333333] rounded-lg border border-[#E8E8E8] dark:border-[#424242]">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]">
                      Lead Name
                    </Label>
                    <p className="font-satoshi font-semibold text-base text-[#2E2E2E] dark:text-white">
                      {row?.name || "—"}
                    </p>
                  </div>

                  {(row?.year || row?.make || row?.model) && (
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]">
                        Vehicle Interest
                      </Label>
                      <p className="font-satoshi font-semibold text-base text-[#2E2E2E] dark:text-white">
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
                  className={`group relative overflow-hidden rounded-lg border-2 p-5 transition-all duration-200 ${
                    row?.email && !isUpdating
                      ? "border-blue-200 dark:border-blue-800/50 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/30 dark:to-[#282828] hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-lg cursor-pointer"
                      : "border-[#E8E8E8] dark:border-[#424242] bg-[#F9FAFB] dark:bg-[#333333] opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div
                      className={`p-3 rounded-full ${
                        row?.email
                          ? "bg-blue-100 dark:bg-blue-900/50 group-hover:scale-110 transition-transform"
                          : "bg-gray-200 dark:bg-[#424242]"
                      }`}
                    >
                      <Mail
                        className={`h-6 w-6 ${
                          row?.email
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-gray-400 dark:text-gray-500"
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-satoshi font-semibold text-sm text-[#2E2E2E] dark:text-white">
                        Email
                      </h3>
                      <p className="font-satoshi text-xs text-[#6B7280] dark:text-[#B1B1B1] break-all">
                        {row?.email || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Call Card */}
                <div
                  onClick={handleCallClick}
                  className={`group relative overflow-hidden rounded-lg border-2 p-5 transition-all duration-200 ${
                    row?.phone && !isUpdating
                      ? "border-green-200 dark:border-green-800/50 bg-gradient-to-br from-green-50 to-white dark:from-green-950/30 dark:to-[#282828] hover:border-green-400 dark:hover:border-green-600 hover:shadow-lg cursor-pointer"
                      : "border-[#E8E8E8] dark:border-[#424242] bg-[#F9FAFB] dark:bg-[#333333] opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div
                      className={`p-3 rounded-full ${
                        row?.phone
                          ? "bg-green-100 dark:bg-green-900/50 group-hover:scale-110 transition-transform"
                          : "bg-gray-200 dark:bg-[#424242]"
                      }`}
                    >
                      <Phone
                        className={`h-6 w-6 ${
                          row?.phone
                            ? "text-green-600 dark:text-green-400"
                            : "text-gray-400 dark:text-gray-500"
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-satoshi font-semibold text-sm text-[#2E2E2E] dark:text-white">
                        Call
                      </h3>
                      <p className="font-satoshi text-xs text-[#6B7280] dark:text-[#B1B1B1]">
                        {row?.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Text Card */}
                <div
                  onClick={handleTextClick}
                  className={`group relative overflow-hidden rounded-lg border-2 p-5 transition-all duration-200 ${
                    row?.phone && !isUpdating
                      ? "border-purple-200 dark:border-purple-800/50 bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/30 dark:to-[#282828] hover:border-purple-400 dark:hover:border-purple-600 hover:shadow-lg cursor-pointer"
                      : "border-[#E8E8E8] dark:border-[#424242] bg-[#F9FAFB] dark:bg-[#333333] opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div
                      className={`p-3 rounded-full ${
                        row?.phone
                          ? "bg-purple-100 dark:bg-purple-900/50 group-hover:scale-110 transition-transform"
                          : "bg-gray-200 dark:bg-[#424242]"
                      }`}
                    >
                      <MessageSquare
                        className={`h-6 w-6 ${
                          row?.phone
                            ? "text-purple-600 dark:text-purple-400"
                            : "text-gray-400 dark:text-gray-500"
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-satoshi font-semibold text-sm text-[#2E2E2E] dark:text-white">
                        Text
                      </h3>
                      <p className="font-satoshi text-xs text-[#6B7280] dark:text-[#B1B1B1]">
                        {row?.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 p-6 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowContactModal(false)}
              disabled={isUpdating}
              className="w-full h-12 rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] border-[#E8E8E8] dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
            >
              Close
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ContactModal;
