"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { UserPlus } from "lucide-react";

import { dispatchNotification } from "../../../api";
import { formatDate } from "../../utils";
import { putAssignedLead } from "../actions";
import { setLeads } from "../../../../redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { DialogDescription } from "@radix-ui/react-dialog";

const AssignModal = ({ row, setShowAssignModal, users }: any) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state) => state.leads);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState<any>({
    email: row?.email,
    id: row?.id,
    name: row?.name,
    note: row?.note,
    priority: row?.priority,
    userId: users.find((user: any) => {
      return user.name === row?.userId;
    })?.id,
  });

const onClick = async () => {
  try {
    setIsLoading(true);
    const { id, note, priority, userId } = formData;

    if (!userId) {
      dispatchNotification({
        message: "Please select a user to assign the lead to",
        type: "ERROR",
      });
      return;
    }

    const d = { id, note, priority, userId };
    const data = await putAssignedLead({ formData: d });

    let leadsCopy = JSON.parse(JSON.stringify(leads));

    const idx = leadsCopy.findIndex((lead: any) => {
      return lead.id === data.id;
    });

    if (idx === -1) {
      return dispatchNotification({
        message:
          "Error updating clientside after server update, please refresh browser.",
        type: "ERROR",
      });
    }

    // ✅ Find the assigned user's name from the users list
    const assignedUser = users.find((user: any) => user.id === userId);
    const assignedUserName = assignedUser?.name || data.User?.name || "Unassigned";

    // ✅ Update lead with assigned user info AND status
    leadsCopy[idx] = {
      ...leadsCopy[idx], // Keep existing data
      ...data, // Merge server response
      userId: assignedUserName, // Display user name (for backward compatibility)
      assignedTo: assignedUserName, // ✅ Update assignedTo field with name
      status: "ASSIGNED", // ✅ Set status to ASSIGNED
      createdAt: formatDate(data.createdAt),
      User: data.User || { name: assignedUserName }, // ✅ Ensure User object exists
    };

    dispatch(setLeads(leadsCopy));

    dispatchNotification({
      message: `Lead assigned to ${assignedUserName} successfully`,
      type: "SUCCESS",
    });

    setShowAssignModal(false);
  } catch (error: any) {
    console.error("Error assigning lead:", error);
    dispatchNotification({
      message: error.message || "Failed to assign lead",
      type: "ERROR",
    });
  } finally {
    setIsLoading(false);
  }
};

  return (
    <Dialog open={true} onOpenChange={setShowAssignModal}>
      <DialogContent className="max-w-[550px] p-0 dark:bg-[#282828] dark:border-[#424242] flex flex-col">
        <div className="flex flex-col h-full">
          <DialogHeader className="flex-shrink-0 p-5 pb-3 flex flex-col gap-1">
            <DialogTitle className="font-satoshi font-bold text-xl leading-7 tracking-[-0.3px] text-[#2E2E2E] dark:text-white flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[#008CFF]" />
              Assign Lead
            </DialogTitle>

            <DialogDescription className="font-satoshi text-xs text-[#6B7280] dark:text-[#B1B1B1] m-0 leading-snug">
              Delegate this lead to a team member for further action.
            </DialogDescription>
          </DialogHeader>


          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-5">
            <div className="flex flex-col gap-3 pb-5">
              {/* Lead Information Section */}
              <div className="flex flex-col gap-2 p-3 bg-[#F9FAFB] dark:bg-[#333333] rounded-lg border border-[#E8E8E8] dark:border-[#424242]">
                <h3 className="font-satoshi font-medium text-xs text-[#2E2E2E] dark:text-white mb-1">
                  Lead Information
                </h3>
                
                <div className="grid grid-cols-2 gap-3">
                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <Label 
                      htmlFor="name" 
                      className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]"
                    >
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      value={formData.name || ""}
                      disabled
                      className="h-9 text-sm bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white opacity-60 cursor-not-allowed"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1.5">
                    <Label 
                      htmlFor="email" 
                      className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]"
                    >
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email || ""}
                      disabled
                      className="h-9 text-sm bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white opacity-60 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Assignment Details Section */}
              <div className="flex flex-col gap-3">
                <h3 className="font-satoshi font-medium text-sm text-[#2E2E2E] dark:text-white">
                  Assignment Details
                </h3>

                {/* Assign To */}
                <div className="flex flex-col gap-1.5">
                  <Label className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]">
                    Assign To *
                  </Label>
                  <Select
                    value={formData.userId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, userId: value })
                    }
                  >
                    <SelectTrigger className="h-9 text-sm bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                      <SelectValue placeholder="Select team member" />
                    </SelectTrigger>
                    <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                      {users
                        .filter((user: any) => user.role === "SALESPERSON" || user.role === "ADMIN")
                        .map(({ id, name, role }: { id: string; name: string; role: string }) => (
                          <SelectItem 
                            key={id} 
                            value={id}
                            className="text-sm dark:text-white dark:hover:bg-[#424242]"
                          >
                            {name} ({role})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <p className="font-satoshi text-[10px] text-[#737373] dark:text-[#B1B1B1]">
                    Only SALESPERSON and ADMIN roles can be assigned leads
                  </p>
                </div>

                {/* Priority */}
                <div className="flex flex-col gap-1.5">
                  <Label className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]">
                    Priority Level
                  </Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) =>
                      setFormData({ ...formData, priority: value })
                    }
                  >
                    <SelectTrigger className="h-9 text-sm bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                      <SelectValue placeholder="Select priority level" />
                    </SelectTrigger>
                    <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                      {["High", "Medium", "Low"].map((val) => (
                        <SelectItem 
                          key={val} 
                          value={val}
                          className="text-sm dark:text-white dark:hover:bg-[#424242]"
                        >
                          {val}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Note */}
                {/* <div className="flex flex-col gap-1.5">
                  <Label 
                    htmlFor="note" 
                    className="font-satoshi font-medium text-xs text-[#424242] dark:text-[#B1B1B1]"
                  >
                    Notes
                  </Label>
                  <Textarea
                    id="note"
                    value={formData.note || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, note: e.target.value })
                    }
                    rows={3}
                    placeholder="Add any notes or instructions..."
                    className="text-sm bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white resize-none"
                  />
                </div> */}
              </div>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 p-5 pt-3">
            <Button
              onClick={onClick}
              disabled={isLoading || !formData.userId}
              className="w-full h-10 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-sm leading-5 tracking-[-0.2px] disabled:opacity-50 disabled:cursor-not-allowed text-white"
            >
              {isLoading ? "Assigning..." : "Assign Lead"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AssignModal;
