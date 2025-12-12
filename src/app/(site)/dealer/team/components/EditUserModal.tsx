"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
      <DialogContent
        className="max-w-lg dark:bg-[#282828] dark:border-[#424242]"
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          margin: 0,
        }}
      >
        <DialogHeader>
          <DialogTitle className="dark:text-white">Edit User</DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            Update user information and accessibility.
            {emailChanged && (
              <span className="block mt-2 text-yellow-600 dark:text-yellow-400">
                ⚠️ Changing the email will require re-verification.
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="dark:text-white">
              Full Name
            </Label>
            <Input
              id="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="dark:bg-[#333333] dark:border-[#424242] dark:text-white"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="dark:text-white">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="dark:bg-[#333333] dark:border-[#424242] dark:text-white"
            />
          </div>

          {/* Role */}
          <div className="space-y-2">
            <Label className="dark:text-white">Role</Label>
            <Select
              value={formData.role}
              onValueChange={(value) =>
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger className="dark:bg-[#333333] dark:border-[#424242] dark:text-white">
                <SelectValue placeholder="Select User Role" />
              </SelectTrigger>
              <SelectContent className="dark:bg-[#282828] dark:border-[#424242] z-99999">
                {["DEALER", "SALESPERSON"].map((name) => (
                  <SelectItem
                    key={name}
                    value={name}
                    className="dark:text-white dark:hover:bg-[#3a3a3a]"
                  >
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            disabled={!isFormValid() || isLoading}
            onClick={onClick}
            className="w-full bg-[#008CFF] hover:bg-[#0077DD]"
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowEditUserModal(false)}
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

export default EditUserModal;
