"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { updateUser } from "../actions";
import { IUser } from "../../types";

interface EditUserModalProps {
  row?: IUser;
  setShowEditUserModal: (show: boolean) => void;
  users: IUser[];
  onSuccess?: () => void;
}

const EditUserModal = ({ row, setShowEditUserModal, users, onSuccess }: EditUserModalProps) => {
  const [formData, setFormData] = useState({
    id: row?.id || "",
    email: row?.email || "",
    name: row?.name || "",
    role: row?.role || "",
  });
  const [isLoading, setIsLoading] = useState(false);

  // Track if email has changed
  const emailChanged = formData.email !== row?.email;

  const isFormValid = () => {
    return (
      formData.name.trim().length > 0 &&
      formData.email.trim().length > 0 &&
      formData.role.trim().length > 0 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) // Basic email validation
    );
  };

  const onClick = async () => {
    if (!isFormValid()) return;

    setIsLoading(true);
    try {
      const result = await updateUser({
        id: formData.id,
        name: formData.name,
        email: formData.email,
        role: formData.role,
        // ✅ If email changed, reset status to pending
        status: emailChanged ? "Email Verification Pending" : row?.status,
      });

      if (result.success) {
        // Show success notification
        if (typeof window !== "undefined") {
          const event = new CustomEvent("notification", {
            detail: {
              message: emailChanged
                ? "User updated successfully. Verification email sent to new address."
                : "User updated successfully.",
              type: "SUCCESS",
            },
          });
          window.dispatchEvent(event);
        }

        // Refresh the user list
        if (onSuccess) {
          onSuccess();
        }

        setShowEditUserModal(false);
      } else {
        // Show error notification
        if (typeof window !== "undefined") {
          const event = new CustomEvent("notification", {
            detail: {
              message: result.error || "Failed to update user",
              type: "ERROR",
            },
          });
          window.dispatchEvent(event);
        }
      }
    } catch (error) {
      console.error("Error updating user:", error);
      if (typeof window !== "undefined") {
        const event = new CustomEvent("notification", {
          detail: {
            message: "An error occurred while updating the user",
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
    <Dialog open={true} onOpenChange={setShowEditUserModal}>
      <DialogContent className="max-w-[600px] p-0 dark:bg-[#282828] dark:border-[#424242] flex flex-col">
        <div className="flex flex-col h-full">
          <DialogHeader className="flex-shrink-0 p-6 pb-4">
            <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white">
              Edit Team Member
            </DialogTitle>
            {emailChanged && (
              <p className="font-satoshi text-sm text-yellow-600 dark:text-yellow-400 mt-2">
                ⚠️ Changing the email will require re-verification.
              </p>
            )}
          </DialogHeader>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-6">
            <div className="flex flex-col gap-4 pb-6">
              {/* Full Name */}
              <div className="flex flex-col gap-2">
                <Label 
                  htmlFor="name" 
                  className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]"
                >
                  Full Name *
                </Label>
                <Input
                  id="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-2">
                <Label 
                  htmlFor="email" 
                  className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]"
                >
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white"
                />
              </div>

              {/* Role */}
              <div className="flex flex-col gap-2">
                <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                  Role *
                </Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) =>
                    setFormData({ ...formData, role: value })
                  }
                >
                  <SelectTrigger className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                    <SelectValue placeholder="Select User Role" />
                  </SelectTrigger>
                  <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                    {["DEALER", "SALESPERSON"].map((name) => (
                      <SelectItem
                        key={name}
                        value={name}
                        className="dark:text-white dark:hover:bg-[#424242]"
                      >
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 p-6 pt-4">
            <Button
              disabled={!isFormValid() || isLoading}
              onClick={onClick}
              className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] disabled:opacity-50 disabled:cursor-not-allowed text-white"
            >
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditUserModal;
