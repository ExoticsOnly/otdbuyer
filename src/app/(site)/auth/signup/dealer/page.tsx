"use client";
import { useEffect, useState } from "react";
import { Icon, Grid, GridColumn, GridRow } from "semantic-ui-react";
import styled from "styled-components";

import { Button, Column, Row, Segment } from "../../../../components";
import { getUserCheck } from "./actions";
import { ILayout } from "./types";
import CreateAccount from "./CreateAccount";
import Integrations from "./Integrations";
import ManagementSoftware from "./ManagementSoftware";
import Packages from "./Packages";
import PaymentMethod from "./PaymentMethod";
import RegisterDealer from "./RegisterDealer";

const GridStyled = styled(Grid)`
  color: ${(p) => p.theme.text};
`;

const sidebarData = [
  {
    title: "Create Account",
    subtitle: "Signup to create your dealer account.",
  },
  {
    title: "Register as a dealer",
    subtitle: "Join our network and start selling.",
  },
  {
    title: "Dealer Management Software",
    subtitle: "Manage your inventory and sales seamlessly.",
  },
  {
    title: "Set Up Integration",
    subtitle: "Connect your systems for smooth operations.",
  },
  {
    title: "Payment Method",
    subtitle: "Add your payment method to complete the process.",
  },
];

const Layout = ({ children, plan, step, setStep }: ILayout) => (
  <GridStyled style={{ height: "100%", padding: "30px 100px", width: "100%" }}>
    <GridRow>
      <GridColumn width={4}>
        <Segment>
          <Column>
            {sidebarData.map(({ title, subtitle }, idx) => (
              <>
                <Row
                  onClick={() => step > idx + 1 && setStep(idx + 1)}
                  style={{ cursor: "pointer", justifyContent: "flex-start" }}
                >
                  <Icon
                    // name={`circle ${step > idx + 1 ? "check" : "dot"}`}
                    style={step >= idx + 1 ? { color: "#008CFF" } : {}}
                  />
                  <p>
                    <b style={step >= idx + 1 ? { color: "#008CFF" } : {}}>
                      {title}
                    </b>
                    <br />
                    {subtitle}
                  </p>
                </Row>
                <br />
              </>
            ))}
          </Column>
        </Segment>
      </GridColumn>
      <GridColumn width={12}>
        <Segment>
          <Row style={{ alignItems: "center" }}>
            <p style={{ marginBottom: "-3px" }}>
              Car Listing {plan?.listings}
              <br />
              <b>${plan?.monthly}.00</b> /monthly
            </p>
            <Button
              primary
              onClick={() => {
                setStep(0);
              }}
            >
              Change Plan
            </Button>
          </Row>
        </Segment>
        <Segment>{children}</Segment>
      </GridColumn>
    </GridRow>
  </GridStyled>
);

const Signup = () => {
  const [plan, setPlan] = useState<object | undefined>();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (plan) {
      (async () => {
        const auth = await getUserCheck();

        if (auth.companyId) {
          setStep(3);
        } else if (auth.email && auth.id) {
          setStep(2);
        }
      })();
    }
  }, [plan]);

  return (
    <>
      {step === 0 && <Packages {...{ setPlan, setStep }} />}
      {step > 0 && (
        <Layout {...{ plan, step, setStep }}>
          {step === 1 && <CreateAccount {...{ plan, setStep }} />}
          {step === 2 && <RegisterDealer {...{ setStep }} />}
          {step === 3 && <ManagementSoftware {...{ setStep }} />}
          {step === 4 && <Integrations />}
          {step === 5 && <PaymentMethod />}
        </Layout>
      )}
    </>
  );
};

export default Signup;
