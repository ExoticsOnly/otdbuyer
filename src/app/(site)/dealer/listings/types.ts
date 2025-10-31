export interface IListing { 
  dateAdded?: string;
  daysListed?: string;
  id?: number;
  listingPrice?: string | number | undefined;
  make?: string;
  mileage?: number;
  model?: string;
  otdPrice?: string | number | undefined;
  status?: string;
  stock?: number;
  thumbnail?: File | string;
  year?: number;
  vin?: string;
}

export interface ICarForm {
  formData: IListing;
  setFormData: (value: IListing | undefined) => void;
}

export interface IDeleteModal {
  row: IListing;
  setActiveRow: (value: IListing | undefined) => void;
  setShowDeleteModal: (value: boolean) => void;
}

// export interface IEditModal {
//   row: IListing;
//   setActiveRow: (value: IListing | undefined) => void;
//   setShowEditModal: (value: boolean) => void;
// }

export interface IPauseModal {
  row: IListing;
  setActiveRow: (value: IListing | undefined) => void;
  setShowPauseModal: (value: boolean) => void;
}
