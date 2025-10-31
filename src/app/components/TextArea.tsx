import { TextArea as SemanticTextArea } from 'semantic-ui-react';
import styled from 'styled-components';

const BaseTextArea = styled(SemanticTextArea)`
    background: ${p => p.theme.layout} !important;
    color: ${p => p.theme.text} !important;
`

const TextArea = ({ ...props }) => {
    return (
        <BaseTextArea { ...props } />
    )
}

export { TextArea }