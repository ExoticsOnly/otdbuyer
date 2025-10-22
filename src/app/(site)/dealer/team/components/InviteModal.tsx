// @ts-nocheck
import { useState } from "react";
import {
  FormField as SemanticFormField,
  ModalActions,
  ModalContent,
  TextArea,
} from "semantic-ui-react";
import styled from "styled-components";

import {
  Button,
  Column,
  Dropdown,
  Input,
  Form,
  Modal,
  Row,
} from "../../../../components";
import { dispatchNotification } from "../../../api";
import { formatCurrency, formatDate } from "../../utils";
import { isCompleteForm } from "../utils";
import { postInvite } from "../actions";
import { setUsers } from "../../../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";

const FormField = styled(SemanticFormField)`
  width: 100% !important;
`;

const InviteModal = ({ row, setShowInviteModal }) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    email: row?.email,
  });

  const onClick = async () => {
    const data = await postInvite({ formData });

    if (data) {
        setShowInviteModal(false);
    }
  };

  return (
    <Modal close={() => setShowInviteModal(false)} open={true} size="tiny">
      <div>
        <h1>Resend Invite</h1>
        <p>Click the "Resend" button to resend an invitation to your team member.</p>
      </div>
      <br />
      <ModalActions>
        <Column>
          <Button
            primary
            onClick={async () => {
              await onClick();
            }}
            style={{ width: "100%" }}
          >
            Resend
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowInviteModal(false);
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

export default InviteModal;
