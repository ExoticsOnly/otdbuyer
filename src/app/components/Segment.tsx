import { ReactNode } from "react";
import { Segment as SemanticSegment } from "semantic-ui-react";
import styled from "styled-components";

interface ISegment {
  children: ReactNode;
  color?: string;
  disabled?: boolean;
  onClick?: () => void;
  raised?: boolean;
  style?: object;
}

const BaseSegment: React.FC<ISegment> = styled(SemanticSegment)`
  background-color: ${(p: { theme: any }) => p.theme.layout} !important;
  color: ${(p: { theme: any }) => p.theme.text} !important;
  display: flex;
  justify-content: space-between;
  margin-bottom: 0px !important;
`;

const Segment = ({
  children,
  ...props
}: ISegment) => <BaseSegment {...props}>{children}</BaseSegment>;

export { Segment };
