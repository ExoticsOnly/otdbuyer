"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Mail } from "lucide-react";

import { resendInvite } from "../actions";
import { IUser } from "../../types";

interface InviteModalProps {
  row?: IUser;
  setShowInviteModal: (show: boolean) => void;
}

const InviteModal = ({ row, setShowInviteModal }: InviteModalProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const onClick = async () => {
    if (!row?.email) return;

    setIsLoading(true);
    try {
      const result = await resendInvite(row.email);

      if (result.success) {
        // Show success notification
        if (typeof window !== "undefined") {
          const event = new CustomEvent("notification", {
            detail: {
              message: `Invitation email with new credentials sent to ${row.email}`,
              type: "SUCCESS",
            },
          });
          window.dispatchEvent(event);
        }

        setShowInviteModal(false);
      } else {
        // Show error notification
        if (typeof window !== "undefined") {
          const event = new CustomEvent("notification", {
            detail: {
              message: result.error || "Failed to send invitation",
              type: "ERROR",
            },
          });
          window.dispatchEvent(event);
        }
      }
    } catch (error) {
      console.error("Error resending invite:", error);
      if (typeof window !== "undefined") {
        const event = new CustomEvent("notification", {
          detail: {
            message: "An error occurred while sending the invitation",
            type: "ERROR",
          },
        });
        window.dispatchEvent(event);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowInviteModal}>
      <DialogContent className="max-w-[600px] p-0 dark:bg-[#282828] dark:border-[#424242] flex flex-col">
        <div className="flex flex-col h-full">
          <DialogHeader className="flex-shrink-0 p-6 pb-4">
            <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white flex items-center gap-3">
              <Mail className="h-7 w-7 text-[#008CFF]" />
              Resend Invitation
            </DialogTitle>
          </DialogHeader>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-6">
            <div className="flex flex-col gap-4 pb-6">
              {/* User Details */}
              <div className="flex flex-col gap-3 p-4 bg-[#F9FAFB] dark:bg-[#333333] rounded-lg border border-[#E8E8E8] dark:border-[#424242]">
                <div className="flex items-center justify-between">
                  <span className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                    Name:
                  </span>
                  <span className="font-satoshi font-medium text-sm text-[#2E2E2E] dark:text-white">
                    {row?.name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                    Email:
                  </span>
                  <span className="font-satoshi font-medium text-sm text-[#2E2E2E] dark:text-white">
                    {row?.email}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                    Role:
                  </span>
                  <span className="font-satoshi font-medium text-sm text-[#2E2E2E] dark:text-white">
                    {row?.role}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                    Current Status:
                  </span>
                  <span
                    className={`font-satoshi font-medium text-sm ${
                      row?.status === "Active"
                        ? "text-green-600 dark:text-green-400"
                        : "text-yellow-600 dark:text-yellow-400"
                    }`}
                  >
                    {row?.status || "Pending"}
                  </span>
                </div>
              </div>

              {/* Info Box - What will be sent */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="font-satoshi font-medium text-sm text-blue-800 dark:text-blue-300 mb-2">
                  📧 A new invitation email will be sent with:
                </p>
                <ul className="font-satoshi text-sm text-blue-700 dark:text-blue-400 ml-5 space-y-1 list-disc">
                  <li>Fresh login credentials</li>
                  <li>A new temporary password</li>
                  <li>Login instructions</li>
                </ul>
              </div>

              {/* Warning Box */}
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="font-satoshi text-sm text-yellow-800 dark:text-yellow-300">
                  ⚠️ <strong>Note:</strong> The user's current password will be replaced with a new temporary password.
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 p-6 pt-4">
            <Button
              onClick={onClick}
              disabled={isLoading}
              className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] disabled:opacity-50 disabled:cursor-not-allowed text-white"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Sending...
                </span>
              ) : (
                "Send Invitation"
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InviteModal;
