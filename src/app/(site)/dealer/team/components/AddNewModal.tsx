import { useState } from "react";
import {
  FormField as SemanticFormField,
  ModalActions,
  ModalContent,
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
import { IAddNewModal } from "../types";
import { isCompleteForm } from "../utils";
import { postUser } from "../actions";
import { setUsers } from "../../../../redux/usersSlice";
import { useAppDispatch } from "../../../../redux/hooks";

const FormField = styled(SemanticFormField)`
  width: 100% !important;
`;

const AddNewModal = ({ setShowAddNewModal, users }: IAddNewModal) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    role: "",
  });

  const onClick = async () => {
    const data = await postUser({ formData });

    if (data) {
      const usersCopy = [...users, { ...data }];
      dispatch(setUsers(usersCopy));
      setShowAddNewModal(false);
    }
  };

  return (
    <Modal close={() => setShowAddNewModal(false)} open={true} size="tiny">
      <div>
        <h1>Add Team Members</h1>
        <p>Add a new team member in your team.</p>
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
              setShowAddNewModal(false);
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

export default AddNewModal;
