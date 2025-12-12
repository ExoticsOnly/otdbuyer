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
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Remove Team Member
          </DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            Are you sure you want to remove this team member? This action cannot be undone.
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
          </div>

          <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-800 dark:text-red-300">
              <strong>⚠️ Warning:</strong> This action will:
            </p>
            <ul className="text-sm text-red-700 dark:text-red-400 mt-2 ml-4 list-disc">
              <li>Permanently delete this user account</li>
              <li>Unassign all leads currently assigned to this user</li>
              <li>Revoke immediate access to the platform</li>
            </ul>
          </div>

          <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-xs text-yellow-800 dark:text-yellow-300">
              💡 <strong>Tip:</strong> Make sure to reassign important leads before removing this user.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            onClick={onClick}
            disabled={isLoading}
            className="w-full bg-red-600 hover:bg-red-700 text-white"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Removing...
              </span>
            ) : (
              "Yes, Remove User"
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowRemoveUserModal(false)}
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

export default RemoveUserModal;
