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
import { postUser, putUser } from "../actions";
import { setUsers } from "../../../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";

const FormField = styled(SemanticFormField)`
  width: 100% !important;
`;

const EditUserModal = ({ row, setShowEditUserModal, users }) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    id: row?.id,
    email: row?.email,
    name: row?.name,
    role: row?.role,
  });

  const onClick = async () => {
    const data = await putUser({ formData });

    if (data) {
      const usersCopy = [...users];
      const userIdx = users.findIndex((user) => {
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
    <Modal close={() => setShowEditUserModal(false)} open={true} size="tiny">
      <div>
        <h1>Edit User</h1>
        <p>Edit user accessibility.</p>
      </div>
      <br />
      <ModalContent>
        <Form>
          <Row>
            <FormField>
              <label>Full Name</label>
              <Input
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                }}
                placeholder="Enter your full name"
                value={formData.name}
              />
            </FormField>
          </Row>
          <br />
          <Row>
            <FormField>
              <label>Email Address</label>
              <Input
                type="email"
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                }}
                placeholder="Enter your email address"
                value={formData.email}
              />
            </FormField>
          </Row>
          <br />
          <Row>
            <FormField>
              <label>Role</label>
              <Dropdown
                onChange={(_, { value }) =>
                  setFormData({ ...formData, role: value })
                }
                options={["Admin", "User"].map((name, idx) => {
                  return { key: idx, text: name, value: name };
                })}
                placeholder="Select User Role"
                value={formData.role}
              />
            </FormField>
          </Row>
        </Form>
      </ModalContent>
      <br />
      <ModalActions>
        <Column>
          <Button
            disabled={!isCompleteForm(formData)}
            primary
            onClick={async () => {
              await onClick();
            }}
            style={{ width: "100%" }}
          >
            Save
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowEditUserModal(false);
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

export default EditUserModal;
