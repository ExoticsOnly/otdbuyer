import { useState } from "react";
import { FormField } from "semantic-ui-react";

import {
  Button,
  Column,
  Input,
  Form,
  Row,
  Radio,
  Dropdown,
} from "../../../../components";
import { IDealerFormData } from "../../../../../types/dealerFormData";
import { manufacturerOptions } from "../../../dealer/listings/utils";
import { postCompanyCreate } from "./actions";
import { statesOptions } from "./utils";

const RegisterDealer = ({ setStep }: { setStep: (value: number) => void }) => {
  const [formData, setFormData] = useState<IDealerFormData>(
    {} as IDealerFormData
  );

  const submit = async () => {
    const company = await postCompanyCreate({ formData });

    if (company) {
      setStep(3);
    }
  };

  return (
    <div style={{ display: "block", margin: "auto", padding: "30px 10%" }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "35px" }}>Register as a Dealer</h1>
        <h4 style={{ fontSize: "16px" }}>
          Provide your dealership details and point of contact information to
          help us assist you better.
        </h4>
      </div>
      <br />
      <br />
      <br />
      <Form>
        <Row>
          <FormField style={{ width: "100%" }}>
            <label>Dealer Name</label>
            <Input
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Enter your dealership name"
              search={false}
              value={formData?.name}
            />
          </FormField>
        </Row>
        <br />
        <Row>
          <FormField>
            <label>Dealership contact phone number</label>
            <Input
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              type="phone"
              value={formData?.phone}
            />
          </FormField>
          <FormField>
            <label>Dealership contact email</label>
            <Input
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              type="email"
              value={formData?.email}
            />
          </FormField>
        </Row>
        <Row>
          <FormField>
            <label>Street</label>
            <Input
              onChange={(e) =>
                setFormData({ ...formData, street: e.target.value })
              }
              value={formData?.street}
            />
          </FormField>
          <FormField>
            <label>State</label>
            <Dropdown
              onChange={(_, { value }) => {
                setFormData({ ...formData, state: value });
              }}
              options={statesOptions}
            />
          </FormField>
        </Row>
        <Row>
          <FormField>
            <label>Zipcode</label>
            <Input
              onChange={(e) =>
                setFormData({ ...formData, zipcode: e.target.value })
              }
              value={formData?.zipcode}
            />
          </FormField>
          <FormField>
            <label>Dealer License Number</label>
            <Input
              onChange={(e) =>
                setFormData({ ...formData, license: e.target.value })
              }
              value={formData?.license}
            />
          </FormField>
        </Row>
        <Column>
          <FormField style={{ width: "100%" }}>
            <label>Total Dealer Fees</label>
            <Input
              onChange={(e) =>
                setFormData({ ...formData, fees: e.target.value })
              }
              placeholder="Enter your dealership fees"
              search={false}
              type="number"
              value={formData?.fees}
            />
          </FormField>
          <p>
            This should include any documentation fees, electronic filing fees
            and/or any fees you charge the customer that are not taxes or
            registration.
          </p>
        </Column>
        <br />
        <Row>
          <FormField style={{ width: "100%" }}>
            <label>Dealer License</label>
            <Input
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];

                if (file) {
                  setFormData({ ...formData, licenseS3: file });
                }
              }}
              type="file"
            />
          </FormField>
        </Row>
        <br />
        <Row>
          <FormField style={{ width: "100%" }}>
            <label>Select Car Type</label>
            <Radio
              checked={formData?.type === "used"}
              onChange={() => {
                setFormData({ ...formData, type: "used" });
              }}
              label="Used Car Dealer"
            />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            <Radio
              checked={formData?.type === "new"}
              onChange={() => {
                setFormData({ ...formData, type: "new" });
              }}
              label="New Car Franchise Dealer"
            />
          </FormField>
        </Row>
        <br />
        <Row>
          <FormField style={{ width: "100%" }}>
            <label>Car Brands</label>
            <Dropdown
              multiple
              onChange={(_, { value }) => {
                setFormData({ ...formData, brands: value });
              }}
              options={manufacturerOptions}
              selection
            />
          </FormField>
        </Row>
        <br />
        <Button
          primary
          onClick={async () => {
            submit();
          }}
          style={{ width: "100%" }}
        >
          Next
        </Button>
        <br />
        <br />
        <p style={{ textAlign: "center" }}>
          Already have an account? <a>Sign In</a>
        </p>
      </Form>
    </div>
  );
};

export default RegisterDealer;
