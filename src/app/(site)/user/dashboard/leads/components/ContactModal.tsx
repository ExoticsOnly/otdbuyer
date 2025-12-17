"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { updateLeadStatus } from "@/app/actions/leads";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import { setLeads } from "@/app/redux/leadsSlice";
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
    if (isUpdating || !row?.id) {
      console.log("Update blocked:", { isUpdating, hasId: !!row?.id });
      return false;
    }

    setIsUpdating(true);

    try {
      console.log("🔄 Updating lead status to CONTACTED for:", row.id);

      const updatedLead = await updateLeadStatus({
        leadId: row.id,
        status: "CONTACTED",
      });

      console.log("✅ Server response:", updatedLead);

      // Update Redux state immediately
      const leadsCopy = JSON.parse(JSON.stringify(leads));
      const idx = leadsCopy.findIndex((lead: any) => lead.id === updatedLead.id);

      if (idx !== -1) {
        leadsCopy[idx] = {
          ...leadsCopy[idx],
          ...updatedLead,
          status: "CONTACTED",
          createdAt: formatDate(updatedLead.createdAt.toString()),
        };

        console.log("📊 Updated lead in Redux:", leadsCopy[idx]);
        dispatch(setLeads(leadsCopy));
      } else {
        console.warn("⚠️ Lead not found in Redux store");
      }

      toast.success("Lead status updated to Contacted");
      return true;
    } catch (error) {
      console.error("❌ Error updating lead status:", error);
      toast.error("Failed to update lead status");
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEmailClick = async () => {
    if (!row?.email || isUpdating) return;

    const success = await updateStatus();
    if (!success) return;

    await new Promise((resolve) => setTimeout(resolve, 100));

    const subject = encodeURIComponent(`Re: ${row.year || ""} ${row.make || ""} ${row.model || ""} Inquiry`);
    const body = encodeURIComponent(
      `Hi ${row.name || "there"},\n\nThank you for your interest in our ${row.year || ""} ${row.make || ""} ${row.model || ""}.\n\nBest regards`,
    );

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(row.email)}&su=${subject}&body=${body}`;
    window.open(gmailUrl, "_blank");

    setTimeout(() => setShowContactModal(false), 150);
  };

  const handleCallClick = async () => {
    if (!row?.phone || isUpdating) return;

    const success = await updateStatus();
    if (!success) return;

    await new Promise((resolve) => setTimeout(resolve, 100));
    window.location.href = `tel:${row.phone}`;

    setTimeout(() => setShowContactModal(false), 150);
  };

  const handleTextClick = async () => {
    if (!row?.phone || isUpdating) return;

    const success = await updateStatus();
    if (!success) return;

    await new Promise((resolve) => setTimeout(resolve, 100));

    const phoneNumber = row.phone.replace(/\D/g, "");
    const message = encodeURIComponent(
      `Hi ${row.name || "there"}, thank you for your interest in our ${row.year || ""} ${row.make || ""} ${row.model || ""}.`,
    );

    window.location.href = `sms:${phoneNumber}${navigator.userAgent.includes("iPhone") ? "&" : "?"}body=${message}`;

    setTimeout(() => setShowContactModal(false), 150);
  };

  const cardBase =
    "group relative overflow-hidden rounded-lg border-2 p-4 sm:p-5 transition-all duration-200 select-none";
  const cardDisabled =
    "border-[#E8E8E8] dark:border-[#424242] bg-[#F9FAFB] dark:bg-[#333333] opacity-50 cursor-not-allowed";

  return (
    <Dialog open={true} onOpenChange={setShowContactModal}>
      <DialogContent
        className="
          w-[calc(100%-1.5rem)] sm:w-full
          max-w-[calc(100%-1.5rem)] sm:max-w-[640px] lg:max-w-[700px]
          p-0
          dark:bg-[#282828] dark:border-[#424242]
          flex flex-col
          max-h-[85vh] sm:max-h-[80vh]
        "
      >
        <div className="flex flex-col h-full min-h-0">
          <DialogHeader className="flex-shrink-0 px-4 sm:px-6 pt-5 sm:pt-6 pb-3 sm:pb-4">
            <DialogTitle className="font-satoshi font-bold text-xl sm:text-[28px] leading-7 sm:leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white">
              Contact Lead
            </DialogTitle>
            <p className="font-satoshi text-sm text-[#6B7280] dark:text-[#B1B1B1] mt-2">
              Choose your preferred method to reach out to {row?.name || "this lead"}.
            </p>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6">
            <div className="flex flex-col gap-4 pb-5 sm:pb-6">
              {/* Lead Info */}
              <div className="flex flex-col gap-3 p-4 bg-[#F9FAFB] dark:bg-[#333333] rounded-lg border border-[#E8E8E8] dark:border-[#424242]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]">
                      Lead Name
                    </Label>
                    <p className="font-satoshi font-semibold text-base text-[#2E2E2E] dark:text-white break-words">
                      {row?.name || "—"}
                    </p>
                  </div>

                  {(row?.year || row?.make || row?.model) && (
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]">
                        Vehicle Interest
                      </Label>
                      <p className="font-satoshi font-semibold text-base text-[#2E2E2E] dark:text-white break-words">
                        {`${row?.year || ""} ${row?.make || ""} ${row?.model || ""}`.trim() || "—"}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Methods */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                {/* Email */}
                <div
                  onClick={row?.email && !isUpdating ? handleEmailClick : undefined}
                  className={`${cardBase} ${
                    row?.email && !isUpdating
                      ? "border-blue-200 dark:border-blue-800/50 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/30 dark:to-[#282828] hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-lg cursor-pointer"
                      : cardDisabled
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
                          row?.email ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-500"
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

                {/* Call */}
                <div
                  onClick={row?.phone && !isUpdating ? handleCallClick : undefined}
                  className={`${cardBase} ${
                    row?.phone && !isUpdating
                      ? "border-green-200 dark:border-green-800/50 bg-gradient-to-br from-green-50 to-white dark:from-green-950/30 dark:to-[#282828] hover:border-green-400 dark:hover:border-green-600 hover:shadow-lg cursor-pointer"
                      : cardDisabled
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
                          row?.phone ? "text-green-600 dark:text-green-400" : "text-gray-400 dark:text-gray-500"
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-satoshi font-semibold text-sm text-[#2E2E2E] dark:text-white">
                        Call
                      </h3>
                      <p className="font-satoshi text-xs text-[#6B7280] dark:text-[#B1B1B1] break-all">
                        {row?.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Text */}
                <div
                  onClick={row?.phone && !isUpdating ? handleTextClick : undefined}
                  className={`${cardBase} ${
                    row?.phone && !isUpdating
                      ? "border-purple-200 dark:border-purple-800/50 bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/30 dark:to-[#282828] hover:border-purple-400 dark:hover:border-purple-600 hover:shadow-lg cursor-pointer"
                      : cardDisabled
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
                          row?.phone ? "text-purple-600 dark:text-purple-400" : "text-gray-400 dark:text-gray-500"
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-satoshi font-semibold text-sm text-[#2E2E2E] dark:text-white">
                        Text
                      </h3>
                      <p className="font-satoshi text-xs text-[#6B7280] dark:text-[#B1B1B1] break-all">
                        {row?.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 px-4 sm:px-6 pt-3 sm:pt-4 pb-5 sm:pb-6">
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
