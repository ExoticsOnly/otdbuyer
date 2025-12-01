import { ReactNode } from "react";
import { Form as SemanticForm } from "semantic-ui-react";
import styled from "styled-components";

const BaseForm = styled(SemanticForm)`
    background-color: ${(p: { theme: any }) => p.theme.layout} !important;
    color: ${(p: { theme: any }) => p.theme.text} !important;

    label {
        color: ${(p: { theme: any }) => p.theme.text} !important;
    }

    .field {
        width: calc(50% - 10px);

        .ui.input input {
            border-color: ${(p: { theme: any }) => p.theme.layoutSecondary} !important;
        }
    }

    textarea {
        background-color: ${(p: { theme: any }) => p.theme.layout} !important;
        color: ${(p: { theme: any }) => p.theme.text} !important;
    }

    input {
        background-color: ${(p: { theme: any }) => p.theme.layout} !important;
        color: ${(p: { theme: any }) => p.theme.text} !important;
    }
}`;

const Form = ({ children, ...props }: { children: ReactNode, style?: object }) => (
  <BaseForm {...props}>{children}</BaseForm>
);

export { Form };
