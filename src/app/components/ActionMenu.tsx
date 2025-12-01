import { ReactNode } from "react";
import styled from "styled-components";

import { Button, Popup } from ".";

const ActionItem = styled.div`
  cursor: pointer;
  padding: 5px 0px;

  &:hover {
    background-color: ${(p: { theme: any }) => p.theme.layoutSecondary};
  }
`;

const ActionMenu = ({
  children,
  row,
}: {
  children: ReactNode;
  row: object;
}) => (
  <Popup
    content={<div>{children}</div>}
    on="click"
    position="left center"
    pinned
  >
    <Button
      icon="ellipsis vertical"
      style={{ borderRadius: "50%", margin: "auto" }}
    >
      {""}
    </Button>
  </Popup>
);

export { ActionItem, ActionMenu };
