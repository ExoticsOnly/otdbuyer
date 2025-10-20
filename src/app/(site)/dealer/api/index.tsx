/// <reference types="vite/client" />
import axios from "axios";
import qs from "qs";

import store from "../../../redux/store";
import {
  addNotification,
  removeNotification,
} from "../../../redux/notificationSlice";

// // mock jwt
// if (import.meta.env.DEV) {
//   // Cookies.set('otdjwt', import.meta.env.VITE_APP_JWT, { secure: true, sameSite: 'Strict' });
// }

// console.log({ ...import.meta.env })

export const BASE_URL = "http://localhost:9000/api/v1/";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  paramsSerializer: (params) =>
    qs.stringify(params, { arrayFormat: "brackets" }),
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  return config;
});

export const del = async (path: string, params?: object) => {
  try {
    const response = await api.delete(path, params);
    return response;
  } catch (error: unknown) {
    // dispatchError(error);
    throw error;
  }
};

export const get = async (path: string, params?: object) => {
  try {
    const response = await api.get(path, params);
    return response;
  } catch (error: unknown) {
    // dispatchError(error);
    throw error;
  }
};

export const postFormData = async (path: string, formData: FormData) => {
  try {
    const response = await api.post(path, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response;
  } catch (error: unknown) {
    throw error;
  }
};


export const post = async (path: string, obj: object) => {
  try {
    const response = await api.post(path, obj);
    return response;
  } catch (error: unknown) {
    // dispatchError(error);
    throw error;
  }
};

export const put = async (path: string, obj?: object) => {
  try {
    const response = await api.put(path, obj);
    return response;
  } catch (error: unknown) {
    // dispatchError(error);
    throw error;
  }
};

export const dispatchError = (err: any) => {
  const message = err.message !== undefined ? err.message : err.toString();
  store.dispatch(addNotification({ message, type: "ERROR" }));
  setTimeout(() => {
    store.dispatch(removeNotification());
  }, 5000);
};

export const dispatchNotification = ({
  message,
  type,
}: {
  message: string;
  type: string;
}) => {
  store.dispatch(addNotification({ message, type }));
  setTimeout(() => {
    store.dispatch(removeNotification());
  }, 3500);
};
