// app/(site)/dealer/leads/utils.ts

export const searchMap = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  year: "Year",
  make: "Make",
  model: "Model",
  assignedTo: "Assigned To", // ✅ Added
  status: "Status", // ✅ Added
  priority: "Priority",
};

export const sortByOptions = [
  {
    type: {
      createdAt: "desc",
    },
    value: "Newest First",
  },
  {
    type: {
      createdAt: "asc",
    },
    value: "Oldest First",
  },
  {
    type: {
      name: "asc",
    },
    value: "Name (A-Z)",
  },
  {
    type: {
      name: "desc",
    },
    value: "Name (Z-A)",
  },
  {
    type: {
      email: "asc",
    },
    value: "Email (A-Z)",
  },
  {
    type: {
      email: "desc",
    },
    value: "Email (Z-A)",
  },
  {
    type: {
      make: "asc",
    },
    value: "Make (A-Z)",
  },
  {
    type: {
      make: "desc",
    },
    value: "Make (Z-A)",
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

export const statusOptions = [
  {
    key: 0,
    text: "NEW",
    value: "NEW",
  },
  {
    key: 1,
    text: "ASSIGNED",
    value: "ASSIGNED",
  },
  {
    key: 2,
    text: "CONTACTED",
    value: "CONTACTED",
  },
  {
    key: 3,
    text: "IN PROGRESS",
    value: "IN PROGRESS",
  },
  {
    key: 4,
    text: "CLOSED",
    value: "CLOSED",
  },
];

export { searchMap as default };
