import { IUser } from "../../layout/types";

export interface IAddNewModal {
  setShowAddNewModal: (value: boolean) => void;
  users: Partial<IUser>[];
}

export interface IRemoveUserModal {
  row: Partial<IUser> | undefined;
  setShowRemoveUserModal: (value: boolean) => void;
  users: IUser[];
}
