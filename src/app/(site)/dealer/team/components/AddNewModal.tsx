"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addTeamMember } from "../actions";
import toast from "react-hot-toast";
import { IUser } from "../../types";

interface AddNewModalProps {
  setShowAddNewModal: (show: boolean) => void;
  users: IUser[];
  onSuccess?: () => void;
}

const AddNewModal = ({ setShowAddNewModal, users, onSuccess }: AddNewModalProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRoleChange = (value: string) => {
    setFormData({
      ...formData,
      role: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.email || !formData.role || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Password validation (minimum 6 characters)
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      const result = await addTeamMember(formData);

      if (result.success) {
        toast.success("Team member added successfully! Invitation email sent.");
        
        if (onSuccess) {
          onSuccess();
        }
        
        setShowAddNewModal(false);
      } else {
        toast.error(result.error || "Failed to add team member");
      }
    } catch (error) {
      console.error("Error adding team member:", error);
      toast.error("An error occurred while adding team member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={() => setShowAddNewModal(false)}>
      <DialogContent className="max-w-[600px] p-0 dark:bg-[#282828] dark:border-[#424242] flex flex-col">
        <div className="flex flex-col h-full">
          <DialogHeader className="flex-shrink-0 p-6 pb-4">
            <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white">
              Add New Team Member
            </DialogTitle>
          </DialogHeader>

          {/* Scrollable Content Area */}
          <form onSubmit={handleSubmit} className="flex flex-col flex-1">
            <div className="flex-1 overflow-y-auto px-6">
              <div className="flex flex-col gap-4 pb-6">
                {/* Name Field */}
                <div className="flex flex-col gap-2">
                  <Label 
                    htmlFor="name" 
                    className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]"
                  >
                    Full Name *
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={loading}
                    className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white"
                  />
                </div>

                {/* Email Field */}
                <div className="flex flex-col gap-2">
                  <Label 
                    htmlFor="email" 
                    className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]"
                  >
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                    className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white"
                  />
                </div>

                {/* Role Field */}
                <div className="flex flex-col gap-2">
                  <Label 
                    htmlFor="role" 
                    className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]"
                  >
                    Role *
                  </Label>
                  <Select
                    value={formData.role}
                    onValueChange={handleRoleChange}
                    disabled={loading}
                  >
                    <SelectTrigger className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                      <SelectItem 
                        value="SALESPERSON"
                        className="dark:text-white dark:hover:bg-[#424242]"
                      >
                        Salesperson
                      </SelectItem>
                      <SelectItem 
                        value="DEALER"
                        className="dark:text-white dark:hover:bg-[#424242]"
                      >
                        Dealer
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Password Field */}
                <div className="flex flex-col gap-2">
                  <Label 
                    htmlFor="password" 
                    className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]"
                  >
                    Password *
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter password (min. 6 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white"
                  />
                  <p className="font-satoshi text-xs text-[#737373] dark:text-[#B1B1B1]">
                    This password will be sent to the user via email
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="flex-shrink-0 p-6 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] disabled:opacity-50 disabled:cursor-not-allowed text-white"
              >
                {loading ? "Adding..." : "Add Team Member"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddNewModal;
