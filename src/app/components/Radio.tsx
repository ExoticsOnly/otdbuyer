import { Radio as SemanticRadio } from 'semantic-ui-react'
import styled from 'styled-components'

const BaseRadio = styled(SemanticRadio)`
    color: ${(p: { theme: any }) => p.theme.text} !important;
`

const Radio = ({ ...props }) => {
    return <BaseRadio {...props} />
}

export { Radio }