"use server";
import { BASE_URL, get, post, postFormData, put } from "../../../api";
import { dispatchNotification } from "../../../api";
import { IDealerFormData } from "../../../../../types/dealerFormData";
import { ILogin } from "./types";
import { cookies } from "next/headers";

const getUserCheck = async () => {
  try {
    const res = await get("auth-check");

    if (res.status === 200) {
      return res.data;
    }

    return false;
  } catch (err) {
    console.warn(err);
    return false;
  }
};


const postCompanyCreate = async ({
  formData
}: {
  formData: IDealerFormData;
}) => {
  try {
    const fileData = new FormData();

    Object.entries(formData).forEach(([key, val]) => {
      if (val instanceof File) {
        fileData.append("licenseFile", val);
      } else if (Array.isArray(val) || typeof val === "object") {
        fileData.append(key, JSON.stringify(val));
      } else if (val !== undefined && val !== null) {
        fileData.append(key, val.toString());
      }
    });

    // Get current cookies to forward to API
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    
    // Build cookie header string
    const cookieHeader = allCookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/company`, {
      method: 'POST',
      headers: {
        ...(cookieHeader && { 'Cookie': cookieHeader }),
      },
      body: fileData,
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Failed to create company' }));
      return { 
        success: false, 
        error: errorData.message || 'Failed to create company' 
      };
    }

    // Extract and set cookies from API response
    const setCookieHeaders = response.headers.getSetCookie();
    
    if (setCookieHeaders.length > 0) {
      setCookieHeaders.forEach(cookieString => {
        const [nameValue] = cookieString.split(';');
        const [name, value] = nameValue.split('=');
        
        const options: any = {
          httpOnly: cookieString.includes('HttpOnly'),
          secure: cookieString.includes('Secure'),
          sameSite: 'lax' as const,
          path: '/',
        };
        
        const maxAgeMatch = cookieString.match(/Max-Age=(\d+)/i);
        if (maxAgeMatch) {
          options.maxAge = parseInt(maxAgeMatch[1]);
        }
        
        cookieStore.set(name.trim(), value.trim(), options);
      });
    }

    const data = await response.json();
    
    return { success: true, data };
  } catch (err: any) {
    console.error('Company creation error:', err);
    return { 
      success: false, 
      error: err?.message || 'Failed to create company' 
    };
  }
};

const postFacebookIntegration = async ({
  userAccessToken,
}: {
  userAccessToken: string;
}) => {
  try {
    const res = await post("/connect-facebook-page", {
      accessToken: userAccessToken,
    });
    return res.data;
  } catch (err: any) {
    dispatchNotification({ message: err?.message, type: "ERROR" });
  }
};

const postLogin = async ({ email, password }: ILogin) => {
  try {
    const res = await post("login", { email, password });
    console.log({ res });
    return res.data;
  } catch (err: any) {
    console.log({ err });
    dispatchNotification({
      message: err?.response?.data.error || err?.message,
      type: "ERROR",
    });
  }
};

const postSignUp = async ({ email, password }: { email: string; password: string }) => {
  try {
    // Construct absolute URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const apiUrl = `${baseUrl}/api/v1/signup-code`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ 
        message: 'Failed to sign up' 
      }));
      return { 
        success: false, 
        error: errorData.message || 'Failed to sign up' 
      };
    }

    // Extract and set cookies from API response
    const cookieStore = await cookies();
    const setCookieHeaders = response.headers.getSetCookie();
    
    if (setCookieHeaders.length > 0) {
      setCookieHeaders.forEach(cookieString => {
        const [nameValue] = cookieString.split(';');
        const [name, value] = nameValue.split('=');
        
        const options: any = {
          httpOnly: cookieString.includes('HttpOnly'),
          secure: cookieString.includes('Secure'),
          sameSite: 'lax' as const,
          path: '/',
        };
        
        const maxAgeMatch = cookieString.match(/Max-Age=(\d+)/i);
        if (maxAgeMatch) {
          options.maxAge = parseInt(maxAgeMatch[1]);
        }
        
        cookieStore.set(name.trim(), value.trim(), options);
      });
    }

    const data = await response.json();
    
    return { success: true, data };
  } catch (err: any) {
    console.error('Signup error:', err);
    return { 
      success: false, 
      error: err?.message || 'Failed to sign up' 
    };
  }
};
const postSignUpCreateUser = async ({ 
  email, 
  password, 
  name 
}: { 
  email: string; 
  password: string; 
  name: string;
}) => {
  try {
    // Construct absolute URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const apiUrl = `${baseUrl}/api/v1/signup-user`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, name }),
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ 
        message: 'Failed to create account' 
      }));
      return { 
        success: false, 
        error: errorData.message || 'Failed to create account' 
      };
    }

    // Extract and set cookies from API response
    const cookieStore = await cookies();
    const setCookieHeaders = response.headers.getSetCookie();
    
    if (setCookieHeaders.length > 0) {
      setCookieHeaders.forEach(cookieString => {
        const [nameValue] = cookieString.split(';');
        const [name, value] = nameValue.split('=');
        
        const options: any = {
          httpOnly: cookieString.includes('HttpOnly'),
          secure: cookieString.includes('Secure'),
          sameSite: 'lax' as const,
          path: '/',
        };
        
        const maxAgeMatch = cookieString.match(/Max-Age=(\d+)/i);
        if (maxAgeMatch) {
          options.maxAge = parseInt(maxAgeMatch[1]);
        }
        
        cookieStore.set(name.trim(), value.trim(), options);
      });
    }

    const data = await response.json();
    
    return { success: true, data };
  } catch (err: any) {
    console.error('Create user error:', err);
    return { 
      success: false, 
      error: err?.message || 'Failed to create account' 
    };
  }
};

const putCompany = async ({
  integrationDealer,
}: {
  integrationDealer: unknown;
}) => {
  try {
    // Get current cookies to forward to API
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    
    // Build cookie header string
    const cookieHeader = allCookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');

    // Construct absolute URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const apiUrl = `${baseUrl}/api/v1/company`;

    const response = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(cookieHeader && { 'Cookie': cookieHeader }),
      },
      body: JSON.stringify({ integrationDealer }),
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ 
        message: 'Failed to update dealer management software' 
      }));
      return { 
        success: false, 
        error: errorData.message || 'Failed to update dealer management software' 
      };
    }

    // Extract and set cookies from API response
    const setCookieHeaders = response.headers.getSetCookie();
    
    if (setCookieHeaders.length > 0) {
      setCookieHeaders.forEach(cookieString => {
        const [nameValue] = cookieString.split(';');
        const [name, value] = nameValue.split('=');
        
        const options: any = {
          httpOnly: cookieString.includes('HttpOnly'),
          secure: cookieString.includes('Secure'),
          sameSite: 'lax' as const,
          path: '/',
        };
        
        const maxAgeMatch = cookieString.match(/Max-Age=(\d+)/i);
        if (maxAgeMatch) {
          options.maxAge = parseInt(maxAgeMatch[1]);
        }
        
        cookieStore.set(name.trim(), value.trim(), options);
      });
    }

    const data = await response.json();
    
    return { success: true, data };
  } catch (err: any) {
    console.error('Update company error:', err);
    return { 
      success: false, 
      error: err?.message || 'Failed to update dealer management software' 
    };
  }
};

export {
  getUserCheck,
  postCompanyCreate,
  postFacebookIntegration,
  postLogin,
  postSignUp,
  postSignUpCreateUser,
  putCompany,
};
