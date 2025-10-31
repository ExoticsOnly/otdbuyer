import { CardContent, CardHeader, Icon } from "semantic-ui-react";
import styled from "styled-components";

import { Button, Card, Row } from "./";
import { CarIcon } from "./Car";

interface IPlan {
  btnText?: string,
  idx: number,
  onClick?: () => void,
  p: {
    listings: number,
    monthly: number,
    yearly: number,
  }
}

const StyledCard = styled(Card)`
  min-width: 384px;
  padding: 25px !important;

  .content div {
    justify-content: flex-start !important;
    margin: 10px 0px;
  }

  .header {
    font-size: 18px;
    height: 140px !important;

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

const Plan = ({ btnText = 'Get Started', idx, onClick, p }: IPlan) => {
  return (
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
        {p.features.map((feature: string, idx2: number) => (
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
          onClick={() => onClick && onClick() }
        >
          {btnText}
        </Button>
      </CardContent>
    </StyledCard>
  );
};

export { Plan };
