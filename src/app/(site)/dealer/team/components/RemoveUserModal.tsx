import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { delUser } from "../actions";
import { dispatchNotification } from "../../../api";
import { IRemoveUserModal } from "../types";
import { setUsers } from "../../../../redux/usersSlice";
import { useAppDispatch } from "../../../../redux/hooks";

const RemoveUserModal = ({
  row,
  setShowRemoveUserModal,
  users,
}: IRemoveUserModal) => {
  const dispatch = useAppDispatch();

  const onClick = async () => {
    const data = await delUser({ id: row?.id ?? "" });

    if (data) {
      const usersCopy = [...users];

      const userIndex = usersCopy.findIndex((user) => {
        return user.id === row?.id;
      });

      if (userIndex !== -1) {
        usersCopy.splice(userIndex, 1);
        dispatch(setUsers(usersCopy));
        setShowRemoveUserModal(false);
      } else {
        dispatchNotification({
          message: "Clientside failed to update, please refresh page.",
          type: "WARN",
        });
      }
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowRemoveUserModal}>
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
          <DialogTitle>Remove User</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove this user? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            variant="destructive"
            onClick={onClick}
            className="w-full"
          >
            Yes, Remove
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowRemoveUserModal(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RemoveUserModal;
