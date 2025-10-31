import { ReactNode } from "react";
import { Icon, Message as SemanticMessage, SemanticICONS } from "semantic-ui-react";
import styled from "styled-components";

import { Row } from ".";

const BaseMessage = styled(SemanticMessage)`
  background-color: ${(p) => p.theme.layout} !important;
  border-radius: 8px;
  bottom: 50px;
  color: ${(p) => p.theme.text} !important;
  font-weight: 16px !important;
  left: 50%;
  position: fixed !important;
  transform: translateX(-50%);
  z-index: 9999999;

  &.ERROR {
    background-color: red !important;
    color: white !important;
  }

  &.SUCCESS {
    background-color: #22ad5c !important;
    color: white !important;
  }

  &.WARNING {
    background-color: yellow !important;
  }

  h3 {
    margin-bottom: 0px;
  }
`;

const getIconName = (type: string): SemanticICONS | string => {
  if (type === "ERROR") {
    return "times circle outline";
  } else if (type === "SUCCESS") {
    return "check circle outline";
  } else if (type === "WARNING") {
    return "warning circle";
  } else {
    return "";
  }
};

const Notification = ({
  children,
  type,
  ...props
}: {
  children: ReactNode;
  type: string;
}) => (
  <BaseMessage {...props} className={type}>
    <Row>
      <h3>{children}</h3>&nbsp;
      <Icon name={getIconName(type)} />
    </Row>
  </BaseMessage>
);

export { Notification };
