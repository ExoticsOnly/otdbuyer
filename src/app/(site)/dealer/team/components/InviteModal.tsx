import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { postInvite } from "../actions";

const InviteModal = ({ row, setShowInviteModal }: any) => {
  const [formData] = useState({
    email: row?.email,
  });

  const onClick = async () => {
    const data = await postInvite(formData as any);

    if (data) {
      setShowInviteModal(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowInviteModal}>
      <DialogContent
        className="sm:max-w-md"
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          margin: 0,
        }}
      >
        <DialogHeader className="text-center">
          <DialogTitle>Resend Invite</DialogTitle>
          <DialogDescription>
            Click the "Resend" button to resend an invitation to your team
            member.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={onClick} className="w-full">
            Resend
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowInviteModal(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InviteModal;
