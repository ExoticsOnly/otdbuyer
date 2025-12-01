import { ReactNode } from 'react';
import { Button as SemanticButton } from 'semantic-ui-react';
import styled from 'styled-components';

interface IButton {
    children: ReactNode,
    disabled?: boolean,
    error?: boolean,
    icon?: string,
    onClick?: () => void,
    primary?: boolean,
    secondary?: boolean
    style?: object,
    type?: string
}

const BaseButton = styled(SemanticButton)`
    border-radius: 30px !important;
    background-color: ${(p: { theme: any }) => p.theme.layoutSecondary} !important;
    color: ${(p: { theme: any }) => p.theme.text} !important;
`

const DeleteButton = styled(BaseButton)`
    background-color: red !important;
    color: white !important;
`

const PrimaryButton = styled(BaseButton)`
    background-color: #008CFF !important;
    color: #fff !important;
`

const SecondaryButton = styled(BaseButton)`
    background-color: ${(p: { theme: any }) => p.theme.layoutSecondary} !important; 
`

const Button = ({ children, error, primary, secondary, ...props }: IButton) => {
    if (error) {
        return <DeleteButton {...props}>{children}</DeleteButton>
    }
    
    if (primary) {
        return <PrimaryButton {...props}>{children}</PrimaryButton>
    }

    if (secondary) {
        return <SecondaryButton {...props}>{children}</SecondaryButton>
    }

    return <BaseButton {...props}>{children}</BaseButton>
}

export { Button }
