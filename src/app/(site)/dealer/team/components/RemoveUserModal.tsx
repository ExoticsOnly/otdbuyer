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
import { AlertTriangle } from "lucide-react";

import { deleteUser } from "../actions";
import { IUser } from "../../types";

interface RemoveUserModalProps {
  row?: IUser;
  setShowRemoveUserModal: (show: boolean) => void;
  users: IUser[];
  onSuccess?: () => void;
}

const RemoveUserModal = ({ row, setShowRemoveUserModal, users, onSuccess }: RemoveUserModalProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const onClick = async () => {
    if (!row?.id) return;

    setIsLoading(true);
    try {
      const result = await deleteUser(row.id);

      if (result.success) {
        // Show success notification with details about unassigned leads
        if (typeof window !== "undefined") {
          const message = result.unassignedLeadsCount && result.unassignedLeadsCount > 0
            ? `${row.name} has been removed from the team. ${result.unassignedLeadsCount} lead(s) have been unassigned.`
            : `${row.name} has been removed from the team.`;

          const event = new CustomEvent("notification", {
            detail: {
              message,
              type: "SUCCESS",
            },
          });
          window.dispatchEvent(event);
        }

        // Refresh the user list
        if (onSuccess) {
          onSuccess();
        }

        setShowRemoveUserModal(false);
      } else {
        // Show error notification
        if (typeof window !== "undefined") {
          const event = new CustomEvent("notification", {
            detail: {
              message: result.error || "Failed to remove user",
              type: "ERROR",
            },
          });
          window.dispatchEvent(event);
        }
      }
    } catch (error) {
      console.error("Error removing user:", error);
      if (typeof window !== "undefined") {
        const event = new CustomEvent("notification", {
          detail: {
            message: "An error occurred while removing the user",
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
    <Dialog open={true} onOpenChange={setShowRemoveUserModal}>
      <DialogContent className="max-w-[600px] p-0 dark:bg-[#282828] dark:border-[#424242] flex flex-col">
        <div className="flex flex-col h-full">
          <DialogHeader className="flex-shrink-0 p-6 pb-4">
            <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white flex items-center gap-3">
              <AlertTriangle className="h-7 w-7 text-red-500" />
              Remove Team Member
            </DialogTitle>
            <p className="font-satoshi text-sm text-[#6B7280] dark:text-[#B1B1B1] mt-2">
              Are you sure you want to remove this team member? This action cannot be undone.
            </p>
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
              </div>

              {/* Warning Box - What will happen */}
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="font-satoshi font-medium text-sm text-red-800 dark:text-red-300 mb-2">
                  <strong>⚠️ Warning:</strong> This action will:
                </p>
                <ul className="font-satoshi text-sm text-red-700 dark:text-red-400 ml-5 space-y-1 list-disc">
                  <li>Permanently delete this user account</li>
                  <li>Unassign all leads currently assigned to this user</li>
                  <li>Revoke immediate access to the platform</li>
                </ul>
              </div>

              {/* Tip Box */}
              {/* <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="font-satoshi text-sm text-yellow-800 dark:text-yellow-300">
                  💡 <strong>Tip:</strong> Make sure to reassign important leads before removing this user.
                </p>
              </div> */}
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 p-6 pt-4">
            <Button
              onClick={onClick}
              disabled={isLoading}
              className="w-full h-12 bg-red-600 hover:bg-red-700 rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] disabled:opacity-50 disabled:cursor-not-allowed text-white"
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
                  Removing...
                </span>
              ) : (
                "Yes, Remove User"
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RemoveUserModal;
