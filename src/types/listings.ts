export interface IListing {
  // Core identification
  id?: number;

  // Pricing and mileage
  listingPrice?: number | string | null;
  otdPrice?: number | string | null;
  mileage?: number | null;

  // Vehicle identification
  make?: string | null;
  model?: string | null;
  year?: number | null;
  trim?: string | null;
  vin?: string | null;
  stock?: number | null;
  licensePlate?: string | null;

  taxes?: number | string | null;
  registrationFees?: number | string | null;

  // Vehicle specifications
  bodyType?: string | null;
  fuelType?: string | null;
  transmission?: string | null;
  driveType?: string | null;
  cylinders?: string | null;
  seats?: number | null;
  engine?: string | null;
  style?: string | null;

  // Colors
  exteriorColor?: string | null;
  interiorColor?: string | null;

  // Location
  zipcode?: string | null;
  distanceMeter?: number | null;

  // Seller info
  sellerType?: string | null;

  // Features arrays
  exteriorFeatures?: string[];
  interiorFeatures?: string[];
  technologyFeatures?: string[];
  safetyFeatures?: string[];
  otherFeatures?: string[];
  features?: string[];

  // Media
  images?: string[];
  thumbnail?: string | null;
  thumbnailS3?: string | null;
  thumbnailFile?: File | null; // For form uploads only

  // Listing metadata
  dateAdded?: string | null;
  daysListed?: number | string | null;
  status?: string | null;
  inquiries?: number | null;

  // Contact information
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;

  // Title and ownership
  titleType?: string | null;
  ownershipType?: string | null;
  hasAccident?: boolean | null;

  // Condition details
  numberOfKeys?: number | null;
  tiresCondition?: string | null;

  // Payment and subscription
  stripeSessionId?: string | null;
  stripePriceId?: string | null;
  paymentStatus?: string | null;
  subscriptionId?: string | null;
  subscriptionStatus?: string | null;
  subscriptionEndsAt?: string | null;

  // Relations
  userId?: string | null;
  companyId?: number | null;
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

export interface IEditModal {
  row: IListing;
  setActiveRow: (value: IListing | undefined) => void;
  setShowEditModal: (value: boolean) => void;
  getAndSetListings: (params: {
    page?: number;
    search?: string;
    searchKeys?: string[];
    sortBy?: Record<string, any>;
  }) => Promise<void>;
  currentPage: number;
  search: string;
  searchKeys: string[];
  sortBy: Record<string, any>;
}

export interface IPauseModal {
  row: IListing;
  setActiveRow: (value: IListing | undefined) => void;
  setShowPauseModal: (value: boolean) => void;
}
