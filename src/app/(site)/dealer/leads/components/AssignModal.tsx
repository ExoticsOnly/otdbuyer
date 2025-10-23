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
import { IAssignModal } from "../types";
import { putAssignedLead } from "../actions";
import { ILead, setLeads } from "../../../../redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";

const AssignModal = ({ row, setShowAssignModal, users }: IAssignModal) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state) => state.leads);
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
    const { id, note, priority, userId } = formData;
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
        type: "Error",
      });
    }

    leadsCopy[idx] = data;
    leadsCopy[idx].createdAt = formatDate(leadsCopy[idx].createdAt);

    dispatch(setLeads(leadsCopy));
    setShowAssignModal(false);
  };

  return (
    <Dialog open={true} onOpenChange={setShowAssignModal}>
      <DialogContent
        className="max-w-xl max-h-[90vh] overflow-y-auto"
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
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={formData.email || ""}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          {/* Assign To */}
          <div className="space-y-2">
            <Label>Assign To</Label>
            <Select
              value={formData.userId}
              onValueChange={(value) =>
                setFormData({ ...formData, userId: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select user" />
              </SelectTrigger>
              <SelectContent>
                {users.map(({ id, name }: { id: string; name: string }) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              <SelectContent>
                {["Low", "Medium", "High"].map((val) => (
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
            />
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={onClick} className="w-full">
            Assign Lead
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowAssignModal(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AssignModal;
