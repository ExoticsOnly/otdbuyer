import { Menu } from "@/types/menu";

export const menuData: Menu[] = [
  {
    id: 0,
    title: "Find your Car",
    newTab: false,
    path: "/find-your-car?page=1",
  },
  {
    id: 1,
    title: "Sell your Car",
    newTab: false,
    path: "/sell-your-car",
  },
  {
    id: 2,
    title: "About",
    newTab: false,
    path: "/about",
  },
  {
    id: 3,
    title: "Sign Up",
    newTab: true,
    path: "/auth/signup",
  },
  {
    id: 4,
    title: "Research",
    newTab: false,
    submenu: [
      {
        id: 301,
        title: "Blog",
        newTab: false,
        path: "/blog",
      },
    ],
  },
];

export const dealerMenuData: Menu[] = [
  {
    id: 0,
    title: "Listings",
    newTab: false,
    path: "/dealer/listings"
  },
  {
    id: 1,
    title: "Leads",
    newTab: false,
    path: "/dealer/leads"
  },
  {
    id: 2,
    title: "Team",
    newTab: false,
    path: "/dealer/team"
  },
  {
    id: 3,
    title: "Find Your Car",
    newTab: false,
    path: "/find-your-car?page=1"
  },
  {
    id: 4,
    title: "Account Settings",
    newTab: false,
    path: "/dealer/account-settings"
  },
];

export const salesPersonMenuData: Menu[] = [
  {
    id: 0,
    title: "Listings",
    newTab: false,
    path: "/dealer/listings"
  },
  {
    id: 1,
    title: "Leads",
    newTab: false,
    path: "/dealer/leads"
  },
  {
    id: 3,
    title: "Find Your Car",
    newTab: false,
    path: "/find-your-car?page=1"
  },
  {
    id: 4,
    title: "Account Settings",
    newTab: false,
    path: "/dealer/account-settings"
  },
];

export const privateSellerMenuData: Menu[] = [
  {
    id: 0,
    title: "Listings",
    newTab: false,
    path: "/user/dashboard/listings",
  },
  {
    id: 1,
    title: "Leads",
    newTab: false,
    path: "/user/dashboard/leads",
  },
  {
    id: 2,
    title: "Find Your Car",
    newTab: false,
    path: "/find-your-car?page=1",
  },
  {
    id: 3,
    title: "Sell Your Car",
    newTab: false,
    path: "/sell-your-car",
  },
  {
    id: 4,
    title: "Account Settings",
    newTab: false,
    path: "/user/dashboard/account-settings",
  }
]


