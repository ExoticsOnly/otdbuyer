import { BASE_URL, del, dispatchNotification, get, put } from "../../api";

import { formatApiTypes } from "./utils";
import { formatCurrency, formatDate } from "../../../utils";
import { IGetLeads } from "../leads/types";
import { IListing } from "./types";

const getListings = async ({
  page,
  pageSize = 10,
  search = "",
  searchKeys,
  sortBy,
}: IGetLeads) => {
  try {
    let res;

    // if (page && pageSize) {
    res = await get("listings", {
      params: {
        page,
        pageSize,
        search,
        searchKeys: JSON.stringify(searchKeys),
        sortBy,
      },
    });
    // } else {
    //     res = await get('listings');
    // }

    return res.data;
  } catch (err) {
    //@ts-ignore
    dispatchNotification({ message: err?.message, type: "ERROR" });
  }
};

const delListing = async ({
  id,
  successCb,
  session
}: {
  id: number;
  successCb: Function;
  session: any;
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
    delete formData["dateAdded"];
    delete formData["daysListed"];

    const res = await put("listing", formData);

    res.data.dateAdded = formatDate(res.data.dateAdded);
    res.data.listingPrice = formatCurrency(res.data.listingPrice);
    res.data.otdPrice = formatCurrency(res.data.otdPrice);

    dispatchNotification({
      message: "Listing has been edited.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    //@ts-ignore
    dispatchNotification({ message: err?.message, type: "ERROR" });
  }
};

export { delListing, getListings, postListing, putListing };
