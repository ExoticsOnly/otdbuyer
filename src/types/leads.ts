import { IUser } from "@/types/user";

export interface IAssignModal {
    row: IUser | undefined,
    setShowAssignModal: (value: boolean) => void,
    users: IUser[]
}

export interface IGetLeads {
  page?: number;
  pageSize?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: object;
  companyId?: number;
}

export interface IGetAndSetLeads {
  page?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: object;
}

export interface IPutAssignedLeadFormData {
  formData: {
    id: number;
    note?: string;
    priority: string;
    userId: string;
  };
}

export interface IScheduleModal {
    row: {
        email: string;
        id: number;
        followupDate?: string;
        followupMethod?: string;
        name: string;
        note?: string;
    } | undefined,
    setShowScheduleModal: (value: boolean) => void
}