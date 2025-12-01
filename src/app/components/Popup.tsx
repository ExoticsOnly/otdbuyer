import { ReactNode } from "react";
import { Popup as SemanticPopup } from "semantic-ui-react";
import styled from "styled-components";

const BasePopup = styled(SemanticPopup)`
  background-color: ${(p: { theme: any }) => p.theme.layout} !important;
  color: ${(p: { theme: any }) => p.theme.text} !important;
`;

const Popup = ({
  children,
  ...props
}: {
  content?: ReactNode;
  children: ReactNode;
  on?: string;
  pinned?: boolean,
  position?: string
}) => <BasePopup {...props} trigger={children} />;

export { Popup };
