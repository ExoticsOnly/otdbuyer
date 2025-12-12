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
      // ✅ Build query string manually instead of using params object
      const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });

      // ✅ Add search if it exists
      if (search && search.trim().length > 0) {
        queryParams.append('search', search.trim());
        
        // ✅ Add searchKeys
        if (searchKeys && Array.isArray(searchKeys) && searchKeys.length > 0) {
          queryParams.append('searchKeys', searchKeys.join(','));
        }
      }

      // ✅ Add sortBy params
      if (sortBy && Object.keys(sortBy).length > 0) {
        Object.entries(sortBy).forEach(([key, value]) => {
          queryParams.append(`sortBy_${key}`, value as string);
        });
      }

      console.log('🔍 Query string:', queryParams.toString());

      // ✅ Call API with query string
      res = await get(`leads?${queryParams.toString()}`);
    } else {
      res = await get("leads");
    }

    return res.data;
  } catch (err) {
    console.error('❌ Error in getLeads:', err);
    dispatchNotification({ message: (err as Error)?.message, type: "ERROR" });
    return { data: [], totalCount: 0, totalPages: 0, currentPage: 1 };
  }
};

const putAssignedLead = async ({ formData }: any) => {
  try {
    const res = await put("assignedLead", formData);

    dispatchNotification({
      message: "Lead has been assigned.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    dispatchNotification({ message: (err as Error)?.message, type: "ERROR" });
    throw err;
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
    throw err;
  }
};

export { getLeads, getUsers, putAssignedLead };
