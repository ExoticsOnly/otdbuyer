import { BASE_URL, get, post, postFormData, put } from "../../../api";
import { dispatchNotification } from "../../../api";
import { IDealerFormData } from "../../../../../types/dealerFormData";
import { ILogin } from "./types";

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
  formData,
}: {
  formData: IDealerFormData;
}) => {
  try {
    const fileData = new FormData();

    Object.entries(formData).forEach(([key, val]) => {
      if (val instanceof File) {
        fileData.append("licenseFile", val); // send file under a specific key
      } else if (Array.isArray(val) || typeof val === "object") {
        fileData.append(key, JSON.stringify(val));
      } else if (val !== undefined && val !== null) {
        fileData.append(key, val.toString());
      }
    });

    const response = await postFormData("company", fileData);

    dispatchNotification({ message: "Company Created", type: "SUCCESS" });
    return response.data;
  } catch (err: any) {
    dispatchNotification({ message: err?.message, type: "ERROR" });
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

const postSignUp = async ({ email, password }: ILogin) => {
  try {
    const res = await post("signup-code", { email, password });
    return res.data;
  } catch (err: any) {
    dispatchNotification({ message: err?.message, type: "ERROR" });
  }
};

const postSignUpCreateUser = async ({ email, password }: ILogin) => {
  try {
    const res = await post("signup-user", { email, password });
    dispatchNotification({
      message: `Account created for ${res.data?.email}`,
      type: "SUCCESS",
    });
    return res.data;
  } catch (err: any) {
    dispatchNotification({ message: err?.message, type: "ERROR" });
    return false;
  }
};

// app/(fullpage)/signup/actions.ts
const putCompany = async ({
  integrationDealer,
  dealerCenterId,
  dealerWebsiteUrl,
  marketCheckDealerId,
}: {
  integrationDealer: unknown;
  dealerCenterId?: string;
  dealerWebsiteUrl?: string;
  marketCheckDealerId?: string;
}) => {
  try {
    const res = await put("company", {
      integrationDealer,
      dealerCenterId,
      dealerWebsiteUrl,
      marketCheckDealerId
    });
    dispatchNotification({
      message: `Dealer Management Software Updated`,
      type: "SUCCESS",
    });
    return res.data;
  } catch (err: any) {
    dispatchNotification({ message: err?.message, type: "ERROR" });
    return false;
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
