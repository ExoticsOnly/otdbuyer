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
    title: "Your Listings",
    newTab: false,
    path: "/user/dashboard/listings"
  },
  {
    id: 3,
    title: "About",
    newTab: false,
    path: "/about",
  },
  {
    id: 4,
    title: "Dealer Sign Up",
    newTab: true,
    path: "/auth/signup/dealer",
  },
  {
    id: 5,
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
