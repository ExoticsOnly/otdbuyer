import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

import { dispatchNotification } from "../../../api";
import { formatDate } from "../../utils";
import { putAssignedLead } from "../actions";
import { setLeads } from "../../../../redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";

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

      // Update lead with assigned user info
      leadsCopy[idx] = {
        ...data,
        userId: data.User?.name || data.userId, // Display user name
        createdAt: formatDate(data.createdAt),
      };

      dispatch(setLeads(leadsCopy));

      dispatchNotification({
        message: "Lead assigned successfully",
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
      <DialogContent
        className="max-w-xl max-h-[90vh] overflow-y-auto z-[100]"
        style={{
          position: 'fixed',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          margin: 0,
        }}
      >
        <DialogHeader>
          <DialogTitle>Assign Lead</DialogTitle>
          <DialogDescription>
            Delegate this lead to a team member for further action.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={formData.name || ""}
              disabled
              className="bg-gray-50 dark:bg-gray-800"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={formData.email || ""}
              disabled
              className="bg-gray-50 dark:bg-gray-800"
            />
          </div>

          {/* Assign To */}
          <div className="space-y-2">
            <Label>Assign To *</Label>
            <Select
              value={formData.userId}
              onValueChange={(value) =>
                setFormData({ ...formData, userId: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select user" />
              </SelectTrigger>
              <SelectContent className="z-99999">
                {users
                  .filter((user: any) => user.role === "SALESPERSON" || user.role === "ADMIN")
                  .map(({ id, name, role }: { id: string; name: string; role: string }) => (
                    <SelectItem key={id} value={id}>
                      {name} ({role})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Only SALESPERSON and ADMIN roles can be assigned leads
            </p>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label>Priority Lead</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) =>
                setFormData({ ...formData, priority: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent className="z-999999">
                {["High", "Medium", "Low"].map((val) => (
                  <SelectItem key={val} value={val}>
                    {val}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={formData.note || ""}
              onChange={(e) =>
                setFormData({ ...formData, note: e.target.value })
              }
              rows={4}
              placeholder="Add any notes or instructions for the assigned salesperson..."
            />
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={onClick} className="w-full" disabled={isLoading || !formData.userId}>
            {isLoading ? "Assigning..." : "Assign Lead"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowAssignModal(false)}
            className="w-full"
            disabled={isLoading}
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AssignModal;
