// app/(site)/dealer/leads/utils.ts
export const searchMap = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  year: "Year",
  make: "Make",
  model: "Model",
  assignedTo: "Assigned To",
  status: "Status",
  priority: "Priority",
};

export const sortByOptions = [
  { value: "Latest Inquiry", type: { createdAt: "desc" } },
  { value: "Oldest Inquiry", type: { createdAt: "asc" } },
  { value: "Name (A–Z)", type: { name: "asc" } },
  { value: "Status", type: { status: "asc" } },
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
