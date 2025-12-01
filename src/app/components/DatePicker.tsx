import {
  DateInput as SemanticDatePicker,
  DateTimeInput as SemanticDateTimePicker,
} from "semantic-ui-calendar-react";
import styled from "styled-components";

const BaseDatePicker = styled(SemanticDatePicker)`
  background-color: ${(p: { theme: any }) => p.theme.bgLayout} !important;
  color: ${(p: { theme: any }) => p.theme.text} !important;
  width: 100% !important;

  & > * {
    width: 100% !important;
  }

  .ui.popup {
    background-color: ${(p: { theme: any }) => p.theme.bgLayout} !important;;
    border-radius: 8px;

    // Customize the calendar cells
    .ui.calendar .day {
      color: ${(p: { theme: any }) => p.theme.text} !important;
      font-weight: bold;

      &:hover {
        background-color: #ddd;
      }
    }

    // Highlight selected date
    .ui.calendar .active {
      background-color: #007bff;
      color: #fff;
    }
  }
`;

const BaseDateTimePicker = styled(SemanticDateTimePicker)`
`

const DatePicker = ({ ...props }) => {
  // TODO: formatting or validation
  return <BaseDatePicker {...props} />;
};


const DateTimePicker = ({ ...props }) => {
  // TODO: formatting or validation
  return <BaseDateTimePicker {...props} />;
};

export { DatePicker, DateTimePicker };

// const AppWithRangeAndInPortuguese = () => {
//   const [currentRange, setNewRange] = useState([]);
//   const onChange = (event, data) => setNewRange(data.value);

//   return <SemanticDatepicker locale="pt-BR" onChange={onChange} type="range" />;
// };
