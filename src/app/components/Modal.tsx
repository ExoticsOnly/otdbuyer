import { ReactNode } from 'react'
import {
    Icon,
    Modal as SemanticModal,
    ModalContent,
    ModalHeader,
} from 'semantic-ui-react'
import styled from 'styled-components'

interface IModal {
    children: ReactNode,
    close?: () => void,
    header?: ReactNode,
    open?: boolean,
    size?: string
}

const BaseModal = styled(SemanticModal)`
    background-color: ${(p: { theme: any }) => p.theme.layout} !important;
    color: ${(p: { theme: any }) => p.theme.text} !important;

    & > * {
        background-color: ${(p: { theme: any }) => p.theme.layout} !important;
        color: ${(p: { theme: any }) => p.theme.text} !important;
    }

    .close.icon {
        right: 15px;
        top: 25px;
    }
`

const Modal = ({ children, close, header, open, size }: IModal) => (
    <BaseModal
       open={open}
       size={size}
    >
        {close && <Icon name="close" onClick={() => close()} />}
        {header && <ModalHeader>{header}</ModalHeader>}
        <ModalContent>{children}</ModalContent>
    </BaseModal>
)

export { Modal }