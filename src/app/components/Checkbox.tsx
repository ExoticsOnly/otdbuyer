import { Checkbox as SemanticCheckbox } from "semantic-ui-react";
import styled from "styled-components";

const BaseCheckbox = styled(SemanticCheckbox)`
  // & > * {
  //     background: ${(p: { theme: any }) => p.theme.bgLayout} !important;
  // }
`;

const Checkbox = ({
  ...props
}: {
  checked: boolean;
  onChange: (e: unknown, data: { checked: boolean }) => void;
}) => {
  return <BaseCheckbox {...props} className="check" />;
};

export { Checkbox };
