import { dispatchNotification, get, put } from "../../api";
import { IGetLeads, IPutAssignedLeadFormData } from "./types";

const getLeads = async ({
  page,
  pageSize = 10,
  search = "",
  searchKeys,
  sortBy,
}: IGetLeads) => {
  try {
    let res;

    if (page && pageSize) {
      res = await get("leads", {
        params: { page, pageSize, search, searchKeys, sortBy },
      });
    } else {
      res = await get("leads");
    }

    return res.data;
  } catch (err) {
    dispatchNotification({ message: (err as Error)?.message, type: "ERROR" });
  }
};

const putAssignedLead = async ({ formData }: IPutAssignedLeadFormData) => {
  try {
    const res = await put("assignedLead", formData);

    dispatchNotification({
      message: "Lead has been assigned.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    dispatchNotification({ message: (err as Error)?.message, type: "ERROR" });
  }
};

const getUsers = async (query = {}) => {
  const q = new URLSearchParams(query);

  try {
    const res =
      Object.keys(query).length > 0
        ? await get(`team?${q}`)
        : await get("team");

    return res.data;
  } catch (err) {
    dispatchNotification({ message: (err as Error)?.message, type: "ERROR" });
  }
};

export { getLeads, getUsers, putAssignedLead };
