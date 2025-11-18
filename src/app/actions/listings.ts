import {
  BASE_URL,
  del,
  dispatchNotification,
  get,
  put,
  putFormData,
} from "@/app/(site)/api";
import { formatApiTypes } from "@/utils/listings";
import { formatCurrency, formatDate } from "@/utils/format";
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
      params: {
        page,
        pageSize,
        search,
        searchKeys: JSON.stringify(searchKeys),
        sortBy,
      },
    });

    return res.data;
  } catch (err) {
    //@ts-ignore
    dispatchNotification({ message: err?.message, type: "ERROR" });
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
      fileData.append(key, val);
    });

    const response = await fetch(BASE_URL + "listing", {
      body: fileData,
      credentials: "include",
      method: "POST",
    });
    const res = await response.json();

    res.data.dateAdded = formatDate(res.data.dateAdded);
    res.data.listingPrice = formatCurrency(res.data.listingPrice);
    res.data.otdPrice = formatCurrency(res.data.otdPrice);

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
    // Remove read-only fields
    delete formData["dateAdded"];
    delete formData["daysListed"];

    // Check if there's a new thumbnail file to upload
    const hasThumbnailFile = formData.thumbnailFile instanceof File;

    let res;

    if (hasThumbnailFile) {
      // Use FormData for file upload
      const fileData = new FormData();

      // Format the data properly
      const formattedData = formatApiTypes({ ...formData });

      // Append all form fields
      Object.entries(formattedData).forEach(([key, val]) => {
        if (key === "thumbnailFile") {
          // Append the file with the key "thumbnail"
          fileData.append("thumbnail", formData.thumbnailFile);
        } else if (key === "thumbnail") {
          // Skip blob URLs for thumbnail field
          if (typeof val === "string" && !val.startsWith("blob:")) {
            fileData.append(key, val);
          }
        } else if (val !== null && val !== undefined) {
          fileData.append(key, val as any);
        }
      });

      // Use the putFormData helper
      res = await putFormData("listing", fileData);
    } else {
      // No file upload, use regular PUT
      const cleanedFormData = { ...formData };
      delete cleanedFormData["thumbnailFile"];

      // Remove blob URLs before sending
      if (
        cleanedFormData.thumbnail &&
        cleanedFormData.thumbnail.startsWith("blob:")
      ) {
        delete cleanedFormData["thumbnail"];
      }

      res = await put("listing", cleanedFormData);
    }

    // Format response data
    res.data.dateAdded = formatDate(res.data.dateAdded);
    res.data.listingPrice = formatCurrency(res.data.listingPrice);
    res.data.otdPrice = formatCurrency(res.data.otdPrice);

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
