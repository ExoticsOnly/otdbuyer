"use client";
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
      <DialogContent
        className="max-w-md dark:bg-[#282828] dark:border-[#424242]"
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          margin: 0,
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 dark:text-white">
            <Mail className="h-5 w-5 text-[#008CFF]" />
            Resend Invitation
          </DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            Send a new invitation email with fresh credentials to this team member.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="space-y-2">
            <p className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
              <strong className="dark:text-white">Name:</strong> {row?.name}
            </p>
            <p className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
              <strong className="dark:text-white">Email:</strong> {row?.email}
            </p>
            <p className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
              <strong className="dark:text-white">Role:</strong> {row?.role}
            </p>
            <p className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
              <strong className="dark:text-white">Current Status:</strong>{" "}
              <span className={row?.status === "Active" ? "text-green-600 dark:text-green-400" : "text-yellow-600 dark:text-yellow-400"}>
                {row?.status || "Pending"}
              </span>
            </p>
          </div>

          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              📧 A new invitation email will be sent with:
            </p>
            <ul className="text-sm text-blue-700 dark:text-blue-400 mt-2 ml-4 list-disc">
              <li>Fresh login credentials</li>
              <li>A new temporary password</li>
              <li>Login instructions</li>
            </ul>
          </div>

          <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-xs text-yellow-800 dark:text-yellow-300">
              ⚠️ <strong>Note:</strong> The user's current password will be replaced with a new temporary password.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            onClick={onClick}
            disabled={isLoading}
            className="w-full bg-[#008CFF] hover:bg-[#0077DD]"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              </span>
            ) : (
              "Send Invitation"
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowInviteModal(false)}
            className="w-full dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
            disabled={isLoading}
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InviteModal;
