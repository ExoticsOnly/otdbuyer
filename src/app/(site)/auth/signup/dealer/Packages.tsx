import { CardContent, CardHeader, Icon } from "semantic-ui-react";
import styled from "styled-components";

import { Button, Card, Row, Segment } from "../../../../components";
import { CarIcon } from "./components/Car";
import { IPackages } from "./types";

export const mockPackages = [
  {
    listings: 10,
    monthly: 99.0,
    yearly: 999.0,
    features: [
      "Nationwide listings",
      "Fast Pass high quality leads",
      "Dealer Dashboard with listing analytics",
      "Custom dealer page with only your listings",
    ],
  },
  {
    listings: 50,
    monthly: 399.0,
    yearly: 3999.0,
    features: [
      "Nationwide listings",
      "Fast Pass high quality leads",
      "Dealer Dashboard with listing analytics",
      "Custom dealer page with only your listings",
    ],
  },
  {
    listings: 100,
    monthly: 599.0,
    yearly: 5999.0,
    features: [
      "Nationwide listings",
      "Fast Pass high quality leads",
      "Dealer Dashboard with listing analytics",
      "Custom dealer page with only your listings",
    ],
  },
];

const StyledCard = styled(Card)`
  min-width: 384px;
  padding: 25px !important;

  .content div {
    justify-content: flex-start !important;
    margin: 10px 0px;
  }

  .header {
    font-size: 18px;
    height: 100px !important;

    div {
      justify-content: flex-start;
    }

    .icon {
      align-items: center;
      background-color: rgba(0, 140, 255, 0.1);
      border-radius: 16px;
      display: flex;
      height: 72px;
      justify-content: center;
      width: 72px;
    }
  }

  button {
    height: 52px;
    margin-top: 50px !important;
    width: 100%;
  }

  #monthly {
    font-size: 20px;

    span {
      font-size: 35px;
    }
  }

  #yearly {
    font-size: 20px;

    span {
      font-size: 48px;
    }
  }
`;

const Packages = ({ setPlan, setStep, ...props }: IPackages) => {
  return (
    <Row style={{ justifyContent: "space-evenly" }}>
      <Segment style={{ borderRadius: "12px", padding: "30px", width: "80%" }}>
        {mockPackages.map((p, idx) => (
          <StyledCard key={idx} primary={idx % 2}>
            <CardHeader>
              <Row>
                <div className="icon">
                  <CarIcon inverted={idx % 2 ? true : false} />
                </div>
                &nbsp;
                <p>
                  <b>{p.listings}</b>&nbsp;Car Listings
                </p>
              </Row>
            </CardHeader>
            <hr />
            <CardContent>
              <p id="monthly">
                <span>${p.monthly}</span> /monthly
              </p>
              <p id="yearly">
                <span>${p.yearly}</span> /yearly
              </p>
              <br />
              {p.features.map((feature, idx2) => (
                <Row key={idx2}>
                  <Icon name="check circle" />
                  {feature}
                </Row>
              ))}
            </CardContent>
            <br />
            <CardContent>
              <Button
                primary={idx === 0 || idx === 2}
                onClick={() => {
                  setPlan(p);
                  setStep(1);
                }}
              >
                Get Started
              </Button>
            </CardContent>
          </StyledCard>
        ))}
      </Segment>
    </Row>
  );
};

export default Packages;
