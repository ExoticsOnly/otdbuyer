import axios from "axios";
import qs from "qs";

import store from "../../redux/store";
import {
  addNotification,
  removeNotification,
} from "../../redux/notificationSlice";

console.log("Environment:", process.env.NODE_ENV);

// Next.js environment variables must be prefixed with NEXT_PUBLIC_ to be available on client-side
export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api/v1/";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  paramsSerializer: (params) =>
    qs.stringify(params, { arrayFormat: "brackets" }),
  withCredentials: true, // Ensure cookies are sent with every request
});

// Request interceptor - ensure credentials are always sent
api.interceptors.request.use(
  (config) => {
    // Force withCredentials on every request
    config.withCredentials = true;

    // Add debug logging in development
    if (process.env.NODE_ENV === 'development') {
      console.log('API Request:', {
        method: config.method,
        url: config.url,
        withCredentials: config.withCredentials,
      });
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => {
    // Debug logging in development
    if (process.env.NODE_ENV === 'development') {
      console.log('API Response:', {
        url: response.config.url,
        status: response.status,
      });
    }
    return response;
  },
  (error) => {
    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401) {
      console.error('Unauthorized - missing or invalid token');
      dispatchNotification({
        message: "Session expired. Please log in again.",
        type: "ERROR"
      });
      // Optionally redirect to login
      // window.location.href = '/login';
    }

    // Handle other errors
    if (error.response?.status === 403) {
      console.error('Forbidden - insufficient permissions');
      dispatchNotification({
        message: "You don't have permission to access this resource.",
        type: "ERROR"
      });
    }

    return Promise.reject(error);
  }
);

export const del = async (path: string, params?: object) => {
  try {
    const response = await api.delete(path, params);
    return response;
  } catch (error: unknown) {
    dispatchError(error);
    throw error;
  }
};

export const get = async (path: string, params?: object) => {
  try {
    const response = await api.get(path, { params });
    return response;
  } catch (error: unknown) {
    dispatchError(error);
    throw error;
  }
};

export const postFormData = async (path: string, formData: FormData) => {
  try {
    const response = await api.post(path, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      withCredentials: true, // Ensure cookies are sent with FormData
    });
    return response;
  } catch (error: unknown) {
    dispatchError(error);
    throw error;
  }
};

export const post = async (path: string, obj: object) => {
  try {
    const response = await api.post(path, obj);
    return response;
  } catch (error: unknown) {
    dispatchError(error);
    throw error;
  }
};

export const put = async (path: string, obj?: object) => {
  try {
    const response = await api.put(path, obj);
    return response;
  } catch (error: unknown) {
    dispatchError(error);
    throw error;
  }
};

export const dispatchError = (err: any) => {
  const message = err?.response?.data?.message || err?.message || err.toString();
  console.error('API Error:', message, err);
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

export default api;
