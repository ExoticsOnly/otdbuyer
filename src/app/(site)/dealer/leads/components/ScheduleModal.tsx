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
import { toast } from "react-hot-toast"; // or your toast library

import { dispatchNotification } from "../../../api";
import { formatDate } from "../../utils";
import { putAssignedLead } from "../actions";
import { ILead, setLeads } from "../../../../redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { cn } from "@/lib/utils";

const communicationOptions = ["Call", "Email", "Message", "WhatsApp"];

const ScheduleModal = ({ row, setShowScheduleModal }: any) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state: any) => state.leads);
  const [date, setDate] = useState<Date>();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<any>({
    email: row?.email,
    id: row?.id,
    name: row?.name,
    phone: row?.phone,
    note: row?.note,
    followupMethod: row?.followupMethod || "Call",
  });

  const onClick = async () => {
    if (!date) {
      toast.error("Please select a follow-up date");
      return;
    }

    if (!formData.followupMethod) {
      toast.error("Please select a follow-up method");
      return;
    }

    setIsLoading(true);

    try {
      // Update the lead with follow-up date
      formData.followupDate = date;
      const updatedLead = await putAssignedLead({ formData });

      // Create the reminder
      const reminderResponse = await fetch("/api/reminders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          leadId: row?.id,
          fullName: formData.name,
          email: formData.email,
          phone: formData.phone,
          followUpDate: date.toISOString(),
          followUpMethod: formData.followupMethod,
          note: formData.note,
        }),
      });

      if (!reminderResponse.ok) {
        throw new Error("Failed to create reminder");
      }

      // Update leads in Redux store
      let leadsCopy = JSON.parse(JSON.stringify(leads));
      const idx = leadsCopy.findIndex((lead: ILead) => lead.id === updatedLead.id);

      if (idx === -1) {
        throw new Error("Lead not found in local state");
      }

      leadsCopy[idx] = updatedLead;
      leadsCopy[idx].createdAt = formatDate(leadsCopy[idx].createdAt);

      dispatch(setLeads(leadsCopy));
      
      toast.success("Follow-up scheduled successfully! You'll receive an email reminder.");
      setShowScheduleModal(false);
    } catch (error) {
      console.error("Error scheduling follow-up:", error);
      toast.error("Failed to schedule follow-up. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowScheduleModal}>
      <DialogContent className="max-w-[670px] max-h-[90vh] overflow-y-auto p-0 dark:bg-[#282828] dark:border-[#424242]">
        <div className="flex flex-col items-start p-6 pb-8 gap-10">
          <DialogHeader className="flex flex-row justify-between items-start gap-10 w-full">
            <div className="flex flex-col gap-1">
              <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white">
                Schedule Follow-Up
              </DialogTitle>
              <DialogDescription className="font-satoshi font-normal text-lg leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-[#B1B1B1] opacity-80">
                Set a reminder to follow up with the lead at the right time.
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="space-y-4 w-full">
            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="dark:text-[#E5E7EB]">
                Full Name
              </Label>
              <Input
                id="name"
                value={formData.name || ""}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                disabled={isLoading}
                className="dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white dark:placeholder:text-[#737373]"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="dark:text-[#E5E7EB]">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ""}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                disabled={isLoading}
                className="dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white dark:placeholder:text-[#737373]"
              />
            </div>

            {/* Date Picker */}
            <div className="space-y-2 w-full">
              <Label className="dark:text-[#E5E7EB]">Follow-up Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={isLoading}
                    className={cn(
                      "w-full justify-start text-left font-normal dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white dark:hover:bg-[#2a2a2a]",
                      !date && "text-muted-foreground dark:text-[#737373]"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>

                <PopoverContent
                  align="start"
                  side="bottom"
                  sideOffset={4}
                  className="z-[9999999] w-auto p-0 rounded-xl border border-[#E5E7EB] bg-white shadow-lg dark:bg-[#282828] dark:border-[#424242]"
                >
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    className="shadcn-calendar"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Follow-up Method */}
            <div className="space-y-2">
              <Label className="dark:text-[#E5E7EB]">Follow-up Method</Label>
              <Select
                value={formData.followupMethod}
                onValueChange={(value) =>
                  setFormData({ ...formData, followupMethod: value })
                }
                disabled={isLoading}
              >
                <SelectTrigger className="dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent className="dark:bg-[#282828] dark:border-[#424242]">
                  {communicationOptions.map((val) => (
                    <SelectItem
                      key={val}
                      value={val}
                      className="dark:text-white dark:hover:bg-[#424242] dark:focus:bg-[#424242]"
                    >
                      {val}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Note */}
            <div className="space-y-2">
              <Label htmlFor="note" className="dark:text-[#E5E7EB]">
                Note
              </Label>
              <Textarea
                id="note"
                value={formData.note || ""}
                onChange={(e: any) =>
                  setFormData({ ...formData, note: e.target.value })
                }
                disabled={isLoading}
                rows={4}
                className="dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white dark:placeholder:text-[#737373]"
                placeholder="Add any notes about this follow-up..."
              />
            </div>
          </div>

          <DialogFooter className="w-full gap-0">
            <Button
              onClick={onClick}
              disabled={isLoading || !date}
              className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-white disabled:opacity-50"
            >
              {isLoading ? "Scheduling..." : "Schedule Follow-up"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleModal;
