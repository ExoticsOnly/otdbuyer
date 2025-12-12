"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import Loader from "@/components/Common/Loader";
import { IUser } from "../../types";

interface AddNewModalProps {
  setShowAddNewModal: (show: boolean) => void;
  users: IUser[];
  onSuccess?: () => void; // ✅ Add onSuccess callback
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
        
        // ✅ Call onSuccess to refresh the user list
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
      <DialogContent className="sm:max-w-[500px] dark:bg-[#282828] dark:border-[#424242]">
        <DialogHeader>
          <DialogTitle className="dark:text-white">Add New Team Member</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name" className="dark:text-white">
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
              className="dark:bg-[#333333] dark:border-[#424242] dark:text-white"
            />
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email" className="dark:text-white">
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
              className="dark:bg-[#333333] dark:border-[#424242] dark:text-white"
            />
          </div>

          {/* Role Field */}
          <div className="space-y-2">
            <Label htmlFor="role" className="dark:text-white">
              Role *
            </Label>
            <Select
              value={formData.role}
              onValueChange={handleRoleChange}
              disabled={loading}
            >
              <SelectTrigger className="dark:bg-[#333333] dark:border-[#424242] dark:text-white">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent className="z-99999 dark:bg-[#282828] dark:border-[#424242]">
                <SelectItem 
                  value="SALESPERSON"
                  className="dark:text-white dark:hover:bg-[#3a3a3a]"
                >
                  Salesperson
                </SelectItem>
                <SelectItem 
                  value="DEALER"
                  className="dark:text-white dark:hover:bg-[#3a3a3a]"
                >
                  Dealer
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <Label htmlFor="password" className="dark:text-white">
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
              className="dark:bg-[#333333] dark:border-[#424242] dark:text-white"
            />
            <p className="text-xs text-muted-foreground dark:text-[#B1B1B1]">
              This password will be sent to the user via email
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddNewModal(false)}
              disabled={loading}
              className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-[#008CFF] hover:bg-[#0077DD]"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  Adding <Loader style="border-white" />
                </span>
              ) : (
                "Add Team Member"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddNewModal;
