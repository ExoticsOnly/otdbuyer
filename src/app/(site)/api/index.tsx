import axios from "axios";
import qs from "qs";

import store from "../../redux/store";
import {
  addNotification,
  removeNotification,
} from "../../redux/notificationSlice";

console.log("Environment:", process.env.NODE_ENV);

// Next.js API routes are served from the same domain
// For local development, point to localhost:3000 (your Next.js app)
// For production, use relative path or your deployed domain
export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined'
    ? `${window.location.origin}/api/v1/`
    : 'http://localhost:3000/api/v1/');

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
        baseURL: config.baseURL,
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
        data: response.data,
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

      // Redirect to login after a short delay
      setTimeout(() => {
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }, 1500);
    }

    // Handle 403 errors (forbidden)
    if (error.response?.status === 403) {
      console.error('Forbidden - insufficient permissions');
      dispatchNotification({
        message: "You don't have permission to access this resource.",
        type: "ERROR"
      });
    }

    // Handle 404 errors
    if (error.response?.status === 404) {
      console.error('Resource not found');
      dispatchNotification({
        message: error.response?.data?.message || "Resource not found.",
        type: "ERROR"
      });
    }

    // Handle 500 errors
    if (error.response?.status === 500) {
      console.error('Server error:', error.response?.data);
      dispatchNotification({
        message: "An error occurred on the server. Please try again later.",
        type: "ERROR"
      });
    }

    return Promise.reject(error);
  }
);

export const del = async (path: string, params?: object) => {
  try {
    const response = await api.delete(path, { params });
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

export const putFormData = async (path: string, formData: FormData) => {
  try {
    const response = await api.put(path, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      withCredentials: true,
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
  const message = err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    err.toString();

  console.error('API Error:', {
    message,
    status: err?.response?.status,
    url: err?.config?.url,
    data: err?.response?.data,
  });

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
