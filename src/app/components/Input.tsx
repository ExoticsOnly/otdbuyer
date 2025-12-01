import { Icon, Input as SemanticInput, Form } from "semantic-ui-react";
import styled from "styled-components";

import { Button } from "./Button";

interface IInput {
  accept?: string;
  disabled?: boolean;
  onChange?: (...args: any[]) => void | Promise<void>;
  onPaste?: (...args: any[]) => void;
  onSubmit?: () => void;
  placeholder?: string;
  search?: boolean;
  type?: string;
  value?: unknown;
}

const BaseInput = styled(SemanticInput)`
  background: ${(p: { theme: any }) => p.theme.layout} !important;
  border-radius: 30px;

  input {
    background: ${(p: { theme: any }) => p.theme.layout} !important;
    color: ${(p: { theme: any }) => p.theme.text} !important;
  }
`;

const SearchInput = styled(BaseInput)`
  button {
    background-color: transparent !important;
    left: 10px !important;
    padding: 0px !important;
    position: absolute;
    top: 50%;
    transform: translate(0px, -50%);
  }
`;

const SearchForm = styled(Form)`
  .ui.action.input > input {
    border-radius: 30px !important;
    padding-left: 30px !important;
  }
`;

const Input = ({ search, ...props }: IInput) => {
  if (search) {
    const { onSubmit } = props;

    return (
      <SearchForm onSubmit={() => onSubmit && onSubmit()}>
        <SearchInput
          {...props}
          action={
            <Button onClick={() => onSubmit && onSubmit()} type="submit">
              <Icon name="search" />
            </Button>
          }
          placeholder="Search..."
        />
      </SearchForm>
    );
  }

  return <BaseInput {...props} />;
};

export { Input };
