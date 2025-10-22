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
import { formatDate } from "../../utils";
import { IAssignModal } from "../types";
import { putAssignedLead } from "../actions";
import { ILead, setLeads } from "../../../../redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";

const FormField = styled(SemanticFormField)`
  width: 100% !important;
`;

const AssignModal = ({ row, setShowAssignModal, users }: IAssignModal) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state) => state.leads);
  const [formData, setFormData] = useState<any>({
    email: row?.email,
    id: row?.id,
    name: row?.name,
    note: row?.note,
    priority: row?.priority,
    userId: users.find((user) => {
      return user.name === row?.userId;
    }).id,
  });

  const onClick = async () => {
    const { id, note, priority, userId } = formData;
    const d = { id, note, priority, userId };

    const data = await putAssignedLead({ formData: d });

    let leadsCopy = JSON.parse(JSON.stringify(leads));

    const idx = leadsCopy.findIndex((lead: any) => {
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
    setShowAssignModal(false);
  };

  return (
    <Modal close={() => setShowAssignModal(false)} open={true} size="tiny">
      <div>
        <h1>Assign Lead</h1>
        <p>Delegate this lead to a team member for further action.</p>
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
                value={formData.name}
              />
            </FormField>
          </Row>
          <Row>
            <FormField>
              <label>Email Address</label>
              <Input
                type="email"
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                }}
                value={formData.email}
              />
            </FormField>
          </Row>
          <Row>
            <FormField>
              <label>Assign To</label>
              <Dropdown
                onChange={(_, { value }) =>
                  setFormData({ ...formData, userId: value })
                }
                options={users.map(
                  ({ id, name }: { id: string; name: string }) => {
                    return { key: id, text: name, value: id };
                  }
                )}
                value={formData.userId}
              />
            </FormField>
          </Row>
          <Row>
            <FormField>
              <label>Priority Lead</label>
              <Dropdown
                onChange={(_, { value }) =>
                  setFormData({ ...formData, priority: value })
                }
                options={["Low", "Medium", "High"].map((val, idx) => {
                  return { key: idx, text: val, value: val };
                })}
                value={formData.priority}
              />
            </FormField>
          </Row>
          <Row>
            <FormField>
              <label>Note</label>
              <TextArea
                onChange={(e) =>
                  setFormData({ ...formData, note: e.target.value })
                }
                value={formData.note}
              />
            </FormField>
          </Row>
        </Form>
      </ModalContent>
      <br />
      <ModalActions>
        <Column>
          <Button
            disabled={false /* TODO: !isCompleteForm(formData)*/}
            primary
            onClick={async () => {
              await onClick();
            }}
            style={{ width: "100%" }}
          >
            Assign Lead
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowAssignModal(false);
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

export default AssignModal;
