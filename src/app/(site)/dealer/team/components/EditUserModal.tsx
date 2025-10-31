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

import { dispatchNotification } from "../../../api";
import { isCompleteForm } from "../utils";
import { putUser } from "../actions";
import { setUsers } from "../../../../redux/usersSlice";
import { useAppDispatch } from "../../../../redux/hooks";

const EditUserModal = ({ row, setShowEditUserModal, users }: any) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    id: row?.id,
    email: row?.email,
    name: row?.name,
    role: row?.role,
  });

  const onClick = async () => {
    const data = await putUser(formData as any);

    if (data) {
      const usersCopy = [...users];
      const userIdx = users.findIndex((user: any) => {
        return user.id === data.id;
      });

      if (userIdx !== -1) {
        usersCopy[userIdx] = data;
      } else {
        dispatchNotification({
          message: "Clientside update failed, refresh the browser.",
          type: "WARN",
        });
      }

      dispatch(setUsers(usersCopy));
      setShowEditUserModal(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowEditUserModal}>
      <DialogContent
        className="max-w-lg"
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          margin: 0,
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>Edit user accessibility.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="Enter your full name"
              value={formData.name}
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
              placeholder="Enter your email address"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          {/* Role */}
          <div className="space-y-2">
            <Label>Role</Label>
            <Select
              value={formData.role}
              onValueChange={(value) =>
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select User Role" />
              </SelectTrigger>
              <SelectContent>
                {["Admin", "User"].map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            disabled={!isCompleteForm(formData)}
            onClick={onClick}
            className="w-full"
          >
            Save
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowEditUserModal(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditUserModal;
