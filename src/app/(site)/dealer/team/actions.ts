import { AxiosError } from "axios";

import { del, dispatchNotification, get, post, put } from "../../api";
import { IUser } from "../types";
import { IGetLeads } from "../leads/types";

const delUser = async ({ id }: { id: string }) => {
  try {
    const res = await del("team", {
      params: { id },
    });

    dispatchNotification({
      message: "User has been removed from company.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    dispatchNotification({
      message:
        (err as AxiosError<{ message: string }>)?.response?.data?.message ||
        (err as Error).message,
      type: "ERROR",
    });
  }
};

const getUsers = async ({
  page,
  pageSize,
  search,
  searchKeys,
  sortBy,
}: IGetLeads) => {
  try {
    const res = await get("team", {
      params: {
        page,
        pageSize,
        search,
        searchKeys,
        sortBy,
      },
    });

    return res.data;
  } catch (err) {
    dispatchNotification({
      message:
        (err as AxiosError<{ message: string }>)?.response?.data?.message ||
        (err as Error).message,
      type: "ERROR",
    });
  }
};

const postInvite = async ({ formData }: { formData: IUser }) => {
  try {
    const res = await post("team-invite", { email: formData.email });

    dispatchNotification({
      message: res.data?.message,
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    dispatchNotification({
      message:
        (err as AxiosError<{ message: string }>)?.response?.data?.message ||
        (err as Error).message,
      type: "ERROR",
    });
  }
};

const postUser = async ({ formData }: { formData: Partial<IUser> }) => {
  try {
    const res = await post("team", formData);

    dispatchNotification({
      message: "Team member successfully added.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    console.log({ err });
    dispatchNotification({
      message:
        (err as AxiosError<{ message: string }>)?.response?.data?.message ||
        (err as Error).message,
      type: "ERROR",
    });
  }
};

const putUser = async ({ formData }: { formData: IUser }) => {
  try {
    const res = await put("team", formData);
    console.log({ res });
    dispatchNotification({
      message: "Team member successfully updated.",
      type: "SUCCESS",
    });

    return res.data;
  } catch (err) {
    dispatchNotification({
      message:
        (err as AxiosError<{ message: string }>)?.response?.data?.message ||
        (err as Error).message,
      type: "ERROR",
    });
  }
};

export { delUser, getUsers, postInvite, postUser, putUser };
