import { useState } from "react";
import { Image } from "semantic-ui-react";

import { Button, Column, Row, Segment } from "../../../../components";
import { putCompany } from "./actions";

const mgmtIntegrations = [
  { logo: "/assets/signup/dealercenter.png", name: "Dealer Center" },
  { logo: "/assets/signup/carsforsale.png", name: "CarsForSale.com" },
  { logo: "/assets/signup/frazer.png", name: "Frazer" },
  { logo: "/assets/signup/dealersocket.png", name: "Dealer Socket" },
  { logo: "/assets/signup/autoraptor.png", name: "Auto Raptor" },
];

const ManagementSoftware = ({
  setStep,
}: {
  setStep: (value: number) => void;
}) => {
  const [integrationDealer, setIntegrationDealer] = useState("");

  const submit = async () => {
    console.log("Integration Dealer", { integrationDealer });
    const update = await putCompany({ integrationDealer });

    if (update) {
      setStep(4);
    }
  };

  return (
    <div style={{ display: "block", margin: "auto", padding: "30px 10%" }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "35px" }}>
          Select Your Dealer Management Software
        </h1>
        <h4 style={{ fontSize: "16px" }}>
          Choose the software your dealership uses so we can ensure proper
          integration.
        </h4>
      </div>
      <br />
      <Column>
        {mgmtIntegrations.map(({ logo, name }, idx) => (
          <Segment
            disabled={name !== "Dealer Center"}
            color={name === integrationDealer ? "blue" : ""}
            key={idx}
            onClick={() => {
              setIntegrationDealer(name);
            }}
            raised={name === integrationDealer}
            style={{ cursor: "pointer", width: "100%" }}
          >
            <Row style={{ alignItems: "center", justifyContent: "flex-start" }}>
              <Image
                src={logo}
                style={{ marginRight: "20px", width: "42px" }}
              />
              {name}
            </Row>
          </Segment>
        ))}
      </Column>
      <br />
      <Button
        primary
        onClick={() => {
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
    </div>
  );
};

export default ManagementSoftware;
