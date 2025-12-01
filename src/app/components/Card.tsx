import { ReactNode } from "react";
import { Card as SemanticCard } from "semantic-ui-react";
import styled from "styled-components";

const BaseCard = styled(SemanticCard)`
  background-color: ${(p: { theme: any }) => p.theme.bg} !important;
  border: 0px solid !important;
  border-radius: 30px !important;
  color: ${(p: { theme: any }) => p.theme.text} !important;
`;

const PrimaryCard = styled(BaseCard)`
  background-color: #008cff !important;
  color: white !important;

  button {
    background-color: #fff !important;
    color: black !important;
  }
`;

const Card = ({
  children,
  primary,
  ...props
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean | number;
}) => {
  if (primary) {
    return <PrimaryCard {...props}>{children}</PrimaryCard>;
  }

  return <BaseCard {...props}>{children}</BaseCard>;
};

export { Card };
