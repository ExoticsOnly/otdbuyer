import { ReactNode } from "react";
import { Dropdown as SemanticDropdown } from "semantic-ui-react";
import styled from "styled-components";

interface IDropdown {
  children?: ReactNode;
  disabled?: boolean;
  multiple?: boolean;
  options: object[];
  onChange: (...args: any[]) => void;
  placeholder?: string;
  selection?: boolean;
  search?: boolean;
  style?: object;
  value?: string;
}

const BaseDropdown = styled(SemanticDropdown)`
    &,
    div .item {
        background-color: ${(p: { theme: any }) => p.theme.layout} !important;
        border-color: ${(p: { theme: any }) => p.theme.layoutSecondary} !important;
        color: ${(p: { theme: any }) => p.theme.text} !important;
    }

    div .item:hover {
        text-decoration: underline;
    }
}`;

const Dropdown = ({ children, ...props }: IDropdown) => (
  <BaseDropdown {...{ ...props }} selection>
    {children}
  </BaseDropdown>
);

export { Dropdown };
