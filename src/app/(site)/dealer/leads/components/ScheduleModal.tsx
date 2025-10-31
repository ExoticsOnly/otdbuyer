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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";

import { dispatchNotification } from "../../../api";
import { formatDate } from "../../utils";
import { putAssignedLead } from "../actions";
import { ILead, setLeads } from "../../../../redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { cn } from "@/lib/utils";

const communicationOptions = ["Call", "Email", "Message"];

const ScheduleModal = ({ row, setShowScheduleModal }: any) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state: any) => state.leads);
  const [date, setDate] = useState<Date>();
  const [formData, setFormData] = useState<any>({
    email: row?.email,
    id: row?.id,
    name: row?.name,
    note: row?.note,
    followupMethod: row?.followupMethod,
  });

  const onClick = async () => {
    if (date) {
      formData.followupDate = date;
    }

    const data = await putAssignedLead({ formData });
    let leadsCopy = JSON.parse(JSON.stringify(leads));

    const idx = leadsCopy.findIndex((lead: ILead) => {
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
    setShowScheduleModal(false);
  };

  return (
    <Dialog open={true} onOpenChange={setShowScheduleModal}>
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
          <DialogTitle>Schedule Follow-Up</DialogTitle>
          <DialogDescription>
            Set a reminder to follow up with the lead at the right time.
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

          {/* Date Picker */}
          <div className="space-y-2">
            <Label>Follow-up Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Follow-up Method */}
          <div className="space-y-2">
            <Label>Follow-up Method</Label>
            <Select
              value={formData.followupMethod}
              onValueChange={(value) =>
                setFormData({ ...formData, followupMethod: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                {communicationOptions.map((val) => (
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
              onChange={(e: any) =>
                setFormData({ ...formData, note: e.target.value })
              }
              rows={4}
            />
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={onClick} className="w-full">
            Schedule Follow-up
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowScheduleModal(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleModal;
