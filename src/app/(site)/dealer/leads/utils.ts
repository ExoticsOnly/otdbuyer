const searchMap = {
  email: "Email",
  make: "Make",
  model: "Model",
  name: "Name",
  priority: "Priority"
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
  {
    type: {
      make: "desc",
    },
    value: "Make (Z-A)",
  },
  {
    type: {
      make: "asc",
    },
    value: "Make (A-Z)",
  },
  {
    type: {
      model: "asc",
    },
    value: "Model (A-Z)",
  },
  {
    type: {
      model: "desc",
    },
    value: "Model (Z-A)",
  },
  {
    type: {
      priority: "desc",
    },
    value: "Priority (High to Low)",
  },
  {
    type: {
      priority: "asc",
    },
    value: "Priority (Low to High)",
  },
];

const statusOptions = [
  {
    key: 0,
    text: "OPEN",
    value: "open",
  },
  {
    key: 1,
    text: "IN PROGRESS",
    value: "in progress",
  },
  {
    key: 2,
    text: "CONTACTED",
    value: "contacted",
  },
  {
    key: 3,
    text: "CLOSED",
    value: "closed",
  },
];

export { searchMap, sortByOptions, statusOptions };
