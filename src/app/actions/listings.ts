import {
  BASE_URL,
  del,
  dispatchNotification,
  get,
  put,
  putFormData,
} from "@/app/(site)/api";
import { formatApiTypes } from "@/utils/listings";
import { IGetLeads } from "@/types/leads";
import { IListing } from "@/types/listings";

const getListings = async ({
  page,
  pageSize = 10,
  search = "",
  searchKeys,
  sortBy,
}: IGetLeads) => {
  try {
    let res;

    res = await get("listings", {
      page,
      pageSize,
      search,
      searchKeys: JSON.stringify(searchKeys),
      sortBy: JSON.stringify(sortBy),
    });

    console.log("Listings response:", res);

    if (res.data && res.data.data) {
      console.log("First listing thumbnail:", res.data.data[0]?.thumbnail);
      console.log("First listing thumbnailS3:", res.data.data[0]?.thumbnailS3);
    }

    return res.data;
  } catch (err) {
    console.error("Error fetching listings:", err);
    //@ts-ignore
    dispatchNotification({ message: err?.message, type: "ERROR" });
  }
};

export const getFullListing = async (id: number) => {
  try {
    const res = await get(`listings/${id}`);
    return res.data;
  } catch (err) {
    console.error("Error fetching listing details:", err);
    dispatchNotification({
      message: "Failed to fetch listing details",
      type: "ERROR"
    });
    return null;
  }
};

const delListing = async ({
  id,
  successCb,
}: {
  id: number;
  successCb: Function;
}) => {
  try {
    const res = await del("listing", { params: { id } });

    successCb();
    dispatchNotification({
      message: "Listing has been permanently deleted.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    //@ts-ignore
    dispatchNotification({ message: err?.message, type: "ERROR" });
  }
};

const postListing = async ({
  formData,
  successCb,
}: {
  formData: IListing;
  successCb: Function;
}) => {
  try {
    const fileData = new FormData();

    formData = formatApiTypes(formData);

    Object.entries(formData).forEach(([key, val]) => {
      if (val !== null && val !== undefined) {
        fileData.append(key, val as any);
      }
    });

    const response = await fetch(BASE_URL + "listing", {
      body: fileData,
      credentials: "include",
      method: "POST",
    });
    const res = await response.json();

    successCb(res.data);
    dispatchNotification({
      message: "Listing has been created.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    console.error(err);
    //@ts-ignore
    dispatchNotification({ message: err?.message, type: "ERROR" });
  }
};

const putListing = async ({ formData }: { formData: any }) => {
  try {
    // Remove read-only and client-only fields
    const cleanedFormData = { ...formData };
    delete cleanedFormData["dateAdded"];
    delete cleanedFormData["daysListed"];
    delete cleanedFormData["thumbnailFile"];
    delete cleanedFormData["thumbnailS3"];
    delete cleanedFormData["features"];

    const hasThumbnailFile = formData.thumbnailFile instanceof File;

    let res;

    if (hasThumbnailFile) {
      const fileData = new FormData();

      const formattedData = formatApiTypes({ ...cleanedFormData });

      Object.entries(formattedData).forEach(([key, val]) => {
        if (val !== null && val !== undefined && val !== "") {
          // Handle arrays by stringifying them
          if (Array.isArray(val)) {
            fileData.append(key, JSON.stringify(val));
          } else {
            fileData.append(key, val as any);
          }
        }
      });

      fileData.append("thumbnail", formData.thumbnailFile);

      const response = await fetch(BASE_URL + "listing", {
        body: fileData,
        credentials: "include",
        method: "PUT",
      });
      res = await response.json();
    } else {
      if (
        cleanedFormData.thumbnail &&
        cleanedFormData.thumbnail.startsWith("blob:")
      ) {
        delete cleanedFormData["thumbnail"];
      }

      // Format API types
      const formattedData = formatApiTypes(cleanedFormData);

      res = await put("listing", formattedData);
    }

    dispatchNotification({
      message: "Listing has been updated.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    console.error("Error updating listing:", err);
    //@ts-ignore
    dispatchNotification({ message: err?.message, type: "ERROR" });
    throw err;
  }
};

export { delListing, getListings, postListing, putListing };
