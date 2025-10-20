const isCompleteForm = (formData: {
  email: string;
  name: string;
  role: string;
}) => {
  return formData.email && formData.name && formData.role;
};

const searchMap = {
  email: "Email",
  name: "Name",
};

const sortByOptions = [
  {
    type: {
      email: "desc",
    },
    value: "Email (Last to First)",
  },
  {
    type: {
      email: "asc",
    },
    value: "Email (First to Last)",
  },
  {
    type: {
      name: "asc",
    },
    value: "Name (First To Last)",
  },
  {
    type: {
      name: "desc",
    },
    value: "Name (Last to First)",
  },
];

export { isCompleteForm, searchMap, sortByOptions };
