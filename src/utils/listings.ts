// import { columnMap } from "./page";
import { IListing } from "@/types/listings";


const columnMap = {
  dateAdded: "Date Added",
  inquiries: "Inquiries",
  listingPrice: "Listing Price",
  make: "Make",
  model: "Model",
  otdPrice: "OTD Price",
  status: "Status",
  stock: "Stock No.",
  vin: "Vin No.",
  year: "Year",
};



const formatApiTypes = (formData: Partial<IListing>) => {
  const fData = JSON.parse(JSON.stringify(formData));

  console.log({ fData });
  if (typeof fData.listingPrice === "string") {
    fData.listingPrice = parseFloat(fData.listingPrice.replace(/[$,]/g, ""));
  }

  if (typeof fData.otdPrice === "string") {
    fData.otdPrice = parseFloat(fData.otdPrice.replace(/[$,]/g, ""));
  }

  fData.mileage = parseInt(fData.mileage);
  fData.stock = parseInt(fData.stock);
  fData.year = parseInt(fData.year);

  return fData;
};

const isCompleteForm = (formData: Partial<IListing>) => {
  const fields = JSON.parse(JSON.stringify(columnMap));

  delete fields["dateAdded"];
  delete fields["daysListed"];
  delete fields["inquiries"];

  const fieldsHaveValues = Object.keys(fields).every((key) => {
    return (
      formData[key as keyof typeof formData] !== undefined &&
      formData[key as keyof typeof formData] !== null
    );
  });

  return fieldsHaveValues;
};

const manufacturerOptions = [
  { key: "acura", value: "acura", text: "Acura" },
  { key: "alfa-romeo", value: "alfa-romeo", text: "Alfa Romeo" },
  { key: "aston-martin", value: "aston-martin", text: "Aston Martin" },
  { key: "audi", value: "audi", text: "Audi" },
  { key: "bentley", value: "bentley", text: "Bentley" },
  { key: "bmw", value: "bmw", text: "BMW" },
  { key: "buick", value: "buick", text: "Buick" },
  { key: "cadillac", value: "cadillac", text: "Cadillac" },
  { key: "chevrolet", value: "chevrolet", text: "Chevrolet" },
  { key: "chrysler", value: "chrysler", text: "Chrysler" },
  { key: "dodge", value: "dodge", text: "Dodge" },
  { key: "ferrari", value: "ferrari", text: "Ferrari" },
  { key: "fiat", value: "fiat", text: "Fiat" },
  { key: "ford", value: "ford", text: "Ford" },
  { key: "gmc", value: "gmc", text: "GMC" },
  { key: "genesis", value: "genesis", text: "Genesis" },
  { key: "honda", value: "honda", text: "Honda" },
  { key: "hyundai", value: "hyundai", text: "Hyundai" },
  { key: "infiniti", value: "infiniti", text: "Infiniti" },
  { key: "jaguar", value: "jaguar", text: "Jaguar" },
  { key: "jeep", value: "jeep", text: "Jeep" },
  { key: "kia", value: "kia", text: "Kia" },
  { key: "lamborghini", value: "lamborghini", text: "Lamborghini" },
  { key: "land-rover", value: "land-rover", text: "Land Rover" },
  { key: "lexus", value: "lexus", text: "Lexus" },
  { key: "lincoln", value: "lincoln", text: "Lincoln" },
  { key: "maserati", value: "maserati", text: "Maserati" },
  { key: "mazda", value: "mazda", text: "Mazda" },
  { key: "mclaren", value: "mclaren", text: "McLaren" },
  { key: "mercedes-benz", value: "mercedes-benz", text: "Mercedes-Benz" },
  { key: "mini", value: "mini", text: "MINI" },
  { key: "mitsubishi", value: "mitsubishi", text: "Mitsubishi" },
  { key: "nissan", value: "nissan", text: "Nissan" },
  { key: "porsche", value: "porsche", text: "Porsche" },
  { key: "ram", value: "ram", text: "RAM" },
  { key: "rolls-royce", value: "rolls-royce", text: "Rolls-Royce" },
  { key: "subaru", value: "subaru", text: "Subaru" },
  { key: "tesla", value: "tesla", text: "Tesla" },
  { key: "toyota", value: "toyota", text: "Toyota" },
  { key: "volkswagen", value: "volkswagen", text: "Volkswagen" },
  { key: "volvo", value: "volvo", text: "Volvo" },
];

const statusOptions = [
  {
    key: 0,
    text: "DRAFT",
    value: "draft", 
  },
  {
    key: 1,
    text: "PAUSED",
    value: "paused",
  },
  {
    key: 2,
    text: "PUBLISHED",
    value: "published",
  },
  {
    key: 3,
    text: "SOLD",
    value: "sold",
  },
];


const searchMap = {
  make: "Make",
  model: "Model",
  vin: "Vin Number",
  year: "Year",
};

const sortByOptions = [
  {
    type: {
      make: "asc",
    },
    value: "Make (A-Z)",
  },
  {
    type: {
      make: "desc",
    },
    value: "Make (Z-A)",
  },
  {
    type: {
      year: "desc",
    },
    value: "Year (Newest First)",
  },
  {
    type: {
      year: "asc",
    },
    value: "Year (Oldest First)",
  },
  {
    type: {
      listingPrice: "desc",
    },
    value: "Listing Price (High to Low)",
  },
  {
    type: {
      listingPrice: "asc",
    },
    value: "Listing Price (Low to High)",
  },
  {
    type: {
      dateAdded: "desc",
    },
    value: "Date Added (Newest First)",
  },
  {
    type: {
      dateAdded: "asc",
    },
    value: "Date Added (Oldest First)",
  },
  {
    type: {
      inquiries: "desc",
    },
    value: "Inquiries (Most to Least)",
  },
  {
    type: {
      inquiries: "asc",
    },
    value: "Inquiries (Least to Most)",
  },
  //   {
  //     key: 10,
  //     type: {
  //       key: "",
  //       dir: 1,
  //     },
  //     value: "Days Listed (Most to Least)",
  //   },
  // {
  //     key: 10,
  //     type: {
  //       key: "",
  //       dir: 0,
  //     },
  //     value: "Days Listed (Least to Most)",
  //   },
];

export {
  formatApiTypes,
  isCompleteForm,
  manufacturerOptions,
  searchMap,
  sortByOptions,
  statusOptions,
};
