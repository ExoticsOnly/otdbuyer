import { ModalActions } from "semantic-ui-react";

import { Button, Column, Modal } from "../../../../components";
import { delUser } from "../actions";
import { dispatchNotification } from "../../../api";
import { IRemoveUserModal } from "../types";
import { setUsers } from "../../../../redux/usersSlice";
import { useAppDispatch } from "../../../../redux/hooks";
import { useSession } from "next-auth/react";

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
    <Modal close={() => setShowRemoveUserModal(false)} open={true} size="tiny">
      <div style={{ textAlign: "center" }}>
        <h1>Are you sure, you want to remove this user?</h1>
        <p>You can't undo this action.</p>
      </div>
      <br />
      <br />
      <ModalActions>
        <Column>
          <Button
            error
            onClick={async () => {
              await onClick();
            }}
            style={{ width: "100%" }}
          >
            Yes, Remove
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowRemoveUserModal(false);
            }}
            style={{ width: "100%" }}
          >
            Cancel
          </Button>
        </Column>
      </ModalActions>
    </Modal>
  );
};

export default RemoveUserModal;
