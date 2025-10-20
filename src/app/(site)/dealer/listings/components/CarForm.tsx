import { FormField } from "semantic-ui-react";

import { Dropdown, Form, Input, Row } from "../../../../components";
import { manufacturerOptions, statusOptions } from "../utils";
import { ICarForm } from "../types";

const CarForm = ({ formData, setFormData }: any) => (
  <Form>
    <Row>
      <FormField>
        <label>Thumbnail</label>
        <Input
          onChange={(e) => {
            const file = e.target.files[0];

            if (file) {
              setFormData({ ...formData, thumbnail: file });
            }
          }}
          type="file"
        />
      </FormField>
    </Row>
    <Row>
      <FormField>
        <label>Make</label>
        <Dropdown
          onChange={(_, { value }) => setFormData({ ...formData, make: value })}
          search
          options={manufacturerOptions}
          value={formData.make}
        />
      </FormField>
      <FormField>
        <label>Vin Number</label>
        <Input
          onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
          value={formData.vin}
        />
      </FormField>
    </Row>
    <Row>
      <FormField>
        <label>Stock Number</label>
        <Input
          onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
          type="number"
          value={formData.stock}
        />
      </FormField>
      <FormField>
        <label>Model</label>
        <Input
          onChange={(e) => setFormData({ ...formData, model: e.target.value })}
          value={formData.model}
        />
      </FormField>
    </Row>
    <Row>
      <FormField>
        <label>Year</label>
        <Input
          onChange={(e) => setFormData({ ...formData, year: e.target.value })}
          type="number"
          value={formData.year}
        />
      </FormField>
      <FormField>
        <label>Mileage</label>
        <Input
          onChange={(e) =>
            setFormData({ ...formData, mileage: e.target.value })
          }
          type="number"
          value={formData.mileage}
        />
      </FormField>
    </Row>
    <Row>
      <FormField>
        <label>Listing Price</label>
        <Input
          onChange={(e) =>
            setFormData({ ...formData, listingPrice: e.target.value })
          }
          type="number"
          value={formData.listingPrice}
        />
      </FormField>
      <FormField>
        <label>OTD Price</label>
        <Input
          onChange={(e) =>
            setFormData({ ...formData, otdPrice: e.target.value })
          }
          type="number"
          value={formData.otdPrice}
        />
      </FormField>
    </Row>
    <Row>
      <FormField>
        <label>Date Added</label>
        <Input disabled value={formData.dateAdded} />
      </FormField>
      <FormField>
        <label>Days Listed</label>
        <Input disabled value={formData.daysListed} />
      </FormField>
    </Row>
    <Row style={{ position: "relative", width: "100%" }}>
      <FormField style={{ width: "100%" }}>
        <label>Status</label>
        <Dropdown
          onChange={(_, { value }) =>
            setFormData({ ...formData, status: value })
          }
          options={statusOptions}
          value={formData.status}
        />
      </FormField>
    </Row>
  </Form>
);

export default CarForm;
