import { ReactNode } from "react";

export interface IIcon {
  lightMode: boolean;
}

export interface IActiveIcon {
  active?: boolean;
  lightMode: boolean;
}

export interface ILayout {
    children: ReactNode,
    lightMode: boolean,
    setLightMode: () => void
}

export interface IUser {
    id: string,
    address: string,
    createdAt: string,
    email: string,
    name: string,
    phone: string,
    role: string,
    companyId: number
}
