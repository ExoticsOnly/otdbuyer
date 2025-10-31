import { Dispatch, ReactNode, SetStateAction } from "react";

export type ICode = {
    "0": string;
    "1": string;
    "2": string;
    "3": string;
    "4": string;
    "5": string;
}
export interface ILayout {
    children: ReactNode,
    plan: Record<string, any> | undefined,
    step: number,
    setStep: (step: number) => void
}

export interface ILogin {
    email: string,
    password: string
}

export interface IPackages {
    setPlan: Dispatch<SetStateAction<object | undefined>>;
    setStep: Dispatch<SetStateAction<number>>;
}