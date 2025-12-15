import { useEffect, useMemo, useState } from "react";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

import { formatDate } from "@/utils/format";
import { putAssignedLead } from "../actions";
import { ILead, setLeads } from "@/app/redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import { cn } from "@/lib/utils";

const communicationOptions = ["Email", "Message"];

const pad2 = (n: number) => String(n).padStart(2, "0");
const toTimeHHmm = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const isAllowedMethod = (m: any) => communicationOptions.includes(m);

const ScheduleModal = ({ row, setShowScheduleModal }: any) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state: any) => state.leads);

  // If you have reminder status on the row, use it; else default to "pending".
  const reminderPending =
    row?.reminderStatus ? row.reminderStatus === "PENDING" : true;

  const isPendingFollowUp = Boolean(
    row?.followupDate && row?.status === "Follow-Up" && reminderPending
  );

  const initialFollowupDate = useMemo(() => {
    if (!isPendingFollowUp) return undefined;
    const d = new Date(row.followupDate);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }, [isPendingFollowUp, row?.followupDate]);

  const [date, setDate] = useState<Date | undefined>(() => initialFollowupDate);

  // Default time:
  // - if already scheduled, prefill from followupDate
  // - else current local time
  const [time, setTime] = useState(() => {
    if (initialFollowupDate) return toTimeHHmm(initialFollowupDate);
    const now = new Date();
    return toTimeHHmm(now);
  });

  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState<any>(() => ({
    email: row?.email,
    id: row?.id,
    name: row?.name,
    phone: row?.phone,
    note: row?.note || "",
    followupMethod: isAllowedMethod(row?.followupMethod) ? row.followupMethod : "Email",
  }));

  // Sync when opening modal for a different row/lead
  useEffect(() => {
    setFormData({
      email: row?.email,
      id: row?.id,
      name: row?.name,
      phone: row?.phone,
      note: row?.note || "",
      followupMethod: isAllowedMethod(row?.followupMethod) ? row.followupMethod : "Email",
    });

    // Prefill from scheduled followupDate when pending
    const shouldPrefill =
      Boolean(row?.followupDate) &&
      row?.status === "Follow-Up" &&
      (row?.reminderStatus ? row.reminderStatus === "PENDING" : true);

    if (shouldPrefill) {
      const d = new Date(row.followupDate);
      if (!Number.isNaN(d.getTime())) {
        setDate(d);
        setTime(toTimeHHmm(d));
      }
    }
  }, [
    row?.id,
    row?.email,
    row?.name,
    row?.phone,
    row?.note,
    row?.followupMethod,
    row?.followupDate,
    row?.status,
    row?.reminderStatus,
  ]);

  // Disable past dates (today allowed)
  const todayStart = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const buildScheduledAt = (d: Date, t: string) => {
    // time input should be "HH:mm" [web:236]
    const match = /^(\d{2}):(\d{2})$/.exec(t || "");
    const hh = match ? Number(match[1]) : 0;
    const mm = match ? Number(match[2]) : 0;

    const scheduledAt = new Date(d);
    scheduledAt.setHours(hh, mm, 0, 0);

    return scheduledAt;
  };

  
  const triggerText = useMemo(() => {
    if (!date) return null;

    const scheduledAt = buildScheduledAt(date, time);
    if (Number.isNaN(scheduledAt.getTime())) return "Pick a date";

    return format(scheduledAt, "PPP p");
  }, [date, time]);


  const onClick = async () => {
    if (!date) {
      toast.error("Please select a follow-up date");
      return;
    }

    if (!formData.followupMethod) {
      toast.error("Please select a follow-up method");
      return;
    }

    const scheduledAt = buildScheduledAt(date, time);

    // Prevent past date-times
    if (scheduledAt < new Date()) {
      toast.error("Please choose a future time");
      return;
    }

    setIsLoading(true);

    try {
      // Private seller: still same lead update fields; backend should set status to Follow-Up
      const payload = { ...formData, followupDate: scheduledAt };
      const updatedLead = await putAssignedLead({ formData: payload });

      // Create reminder for the logged-in USER (no salesperson logic here)
      const reminderResponse = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: row?.id,
          fullName: payload.name,
          email: payload.email,
          phone: payload.phone,
          followUpDate: scheduledAt.toISOString(),
          followUpMethod: payload.followupMethod,
          note: payload.note,
        }),
      });

      if (!reminderResponse.ok) {
        throw new Error("Failed to create reminder");
      }

      const leadsCopy = JSON.parse(JSON.stringify(leads));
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
      <DialogContent className="max-w-[420px] max-h-[90vh] overflow-y-auto p-0 dark:bg-[#282828] dark:border-[#424242]">
        <div className="flex flex-col items-start p-4 pb-5 gap-4">
          <DialogHeader className="flex flex-row justify-between items-start gap-4 w-full">
            <div className="flex flex-col gap-0.5">
              <DialogTitle className="font-satoshi font-bold text-lg leading-6 tracking-[-0.3px] text-[#2E2E2E] dark:text-white">
                Schedule Follow-Up
              </DialogTitle>
              <DialogDescription className="font-satoshi font-normal text-xs leading-4 tracking-[-0.1px] text-[#2E2E2E] dark:text-[#B1B1B1] opacity-80">
                Set a reminder to follow up with the lead at the right time.
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="space-y-2.5 w-full text-black">
            {/* Full Name (locked) */}
            <div className="space-y-1">
              <Label htmlFor="name" className="text-xs text-black dark:text-[#E5E7EB]">
                Full Name
              </Label>
              <Input
                id="name"
                value={formData.name || ""}
                readOnly
                className="h-8 text-xs dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white text-black dark:placeholder:text-[#737373] cursor-not-allowed opacity-90"
              />
            </div>

            {/* Email (locked) */}
            <div className="space-y-1">
              <Label htmlFor="email" className="text-xs dark:text-[#E5E7EB] text-black">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ""}
                readOnly
                className="h-8 text-xs dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white dark:placeholder:text-[#737373] cursor-not-allowed opacity-90"
              />
            </div>

            {/* Date + Time Picker */}
            <div className="space-y-1 w-full">
              <Label className="text-xs dark:text-[#E5E7EB]">Follow-up Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={isLoading}
                    className={cn(
                      "w-full h-8 justify-start text-left text-xs font-normal dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white dark:hover:bg-[#2a2a2a]",
                      !date && "text-muted-foreground dark:text-[#737373]"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-3 w-3" />
                    {date ? triggerText : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>

                <PopoverContent
                  align="center"
                  side="bottom"
                  sideOffset={4}
                  style={{ zIndex: 99999999 }}
                  className="z-[99999999] w-[260px] p-0 rounded-lg border border-[#E5E7EB] bg-white shadow-lg dark:bg-[#282828] dark:border-[#424242]"
                >
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    disabled={(d) => d < todayStart}
                    initialFocus
                    className="calendar-mini"
                  />

                  <div className="border-t border-[#E5E7EB] dark:border-[#424242] px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-gray-500 dark:text-gray-300">
                      Time
                    </span>
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      step={60}
                      disabled={isLoading}
                      className="h-8 w-[120px] text-xs dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white"
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Follow-up Method */}
            <div className="space-y-1">
              <Label className="text-xs dark:text-[#E5E7EB]">Follow-up Method</Label>
              <Select
                value={formData.followupMethod}
                onValueChange={(value) => setFormData({ ...formData, followupMethod: value })}
                disabled={isLoading}
              >
                <SelectTrigger className="h-8 text-xs dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent className="dark:bg-[#282828] dark:border-[#424242] z-[9999999]">
                  {communicationOptions.map((val) => (
                    <SelectItem
                      key={val}
                      value={val}
                      className="text-xs dark:text-white dark:hover:bg-[#424242] dark:focus:bg-[#424242]"
                    >
                      {val}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Note */}
            <div className="space-y-1">
              <Label htmlFor="note" className="text-xs dark:text-[#E5E7EB]">
                Note
              </Label>
              <Textarea
                id="note"
                value={formData.note || ""}
                onChange={(e: any) => setFormData({ ...formData, note: e.target.value })}
                disabled={isLoading}
                rows={2}
                className="text-xs dark:bg-[#1a1a1a] dark:border-[#424242] dark:text-white dark:placeholder:text-[#737373] resize-none"
                placeholder="Add any notes about this follow-up..."
              />
            </div>
          </div>

          <DialogFooter className="w-full gap-0">
            <Button
              onClick={onClick}
              disabled={isLoading || !date}
              className="w-full h-9 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-xs leading-5 tracking-[-0.15px] text-white disabled:opacity-50"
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
