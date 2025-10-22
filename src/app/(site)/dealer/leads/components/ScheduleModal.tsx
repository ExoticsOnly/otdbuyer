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
  DateTimePicker,
} from "../../../../components";
import { dispatchNotification } from "../../../api";
import { formatDate } from "../../utils";
import { IScheduleModal } from "../types";
import { putAssignedLead } from "../actions";
import { ILead, setLeads } from "../../../../redux/leadsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";

const communicationOptions = ["Call", "Email", "Message"].map((item, idx) => {
  return { key: idx, text: item, value: item };
});

const FormField = styled(SemanticFormField)`
  width: 100% !important;
`;

const DatePickerField = styled(FormField)`
  .field {
    width: 100% !important;
  }
`;

const ScheduleModal = ({ row, setShowScheduleModal }: any) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state: any) => state.leads);
  const [formData, setFormData] = useState<any>({
    email: row?.email,
    id: row?.id,
    name: row?.name,
    note: row?.note,
  });

  const onClick = async () => {
    const [date, time] = formData.followupDate.split(" ");
    const [day, month, year] = date.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    formData.followupDate = new Date(year, month - 1, day, hours, minutes);

    const data = await putAssignedLead({ formData });
    let leadsCopy = JSON.parse(JSON.stringify(leads));

    const idx = leadsCopy.findIndex((lead: ILead) => {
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
    setShowScheduleModal(false);
  };

  return (
    <Modal close={() => setShowScheduleModal(false)} open={true} size="tiny">
      <div>
        <h1>Schedule Follow-Up</h1>
        <p>Set a reminder to follow up with the lead at the right time.</p>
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
            <DatePickerField>
              <label>Date</label>
              <DateTimePicker
                id="TEST"
                onChange={(_: any, { value }: any) =>
                  setFormData({ ...formData, followupDate: value })
                }
                value={formData.followupDate}
              />
            </DatePickerField>
          </Row>
          <Row>
            <FormField>
              <label>FollowUp Method</label>
              <Dropdown
                onChange={(_, { value }) =>
                  setFormData({ ...formData, followupMethod: value })
                }
                options={communicationOptions}
                value={formData.followupMethod}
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
              setShowScheduleModal(false);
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

export default ScheduleModal;
