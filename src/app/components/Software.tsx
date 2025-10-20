import { useState } from "react";
import { Image } from "semantic-ui-react";

import { Row, Segment } from ".";
// import DealerCenterLogo from "../assets/signup/dealercenter.png";
// import CarsForSaleLogo from "../assets/signup/carsforsale.png";
// import FrazerLogo from "../assets/signup/frazer.png";
// import DealerSocketLogo from "../assets/signup/dealersocket.png";
// import AutoRaptorLogo from "../assets/signup/autoraptor.png";

const mgmtIntegrations = [
  { logo: "assets/signup/dealercenter.png", name: "Dealer Center" },
  { logo: "assets/signup/carsforsale.png", name: "CarsForSale.com" },
  { logo: "assets/signup/frazer.png", name: "Frazer" },
  { logo: "assets/signup/dealersocket.png", name: "Dealer Socket" },
  { logo: "assets/signup/autoraptor.png", name: "Auto Raptor" },
];

const Software = () => {
  const [integrationDealer, setIntegrationDealer] = useState("");

  return (
    <>
      {mgmtIntegrations.map(
        ({ logo, name }: { logo: string; name: string }, idx) => {
          return (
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
              <Row
                style={{ alignItems: "center", justifyContent: "flex-start" }}
              >
                <Image
                  src={logo}
                  style={{ marginRight: "20px", width: "42px" }}
                />
                {name}
              </Row>
            </Segment>
          );
        }
      )}
    </>
  );
};

export { Software };
