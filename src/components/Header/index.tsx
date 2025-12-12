"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Menu, Search, X } from "lucide-react";

import { Menu as MenuType } from "@/types/menu";
import { menuData, privateSellerMenuData, dealerMenuData, salesPersonMenuData } from "./menuData";
import { onScroll } from "@/libs/scrollActive";
import Account from "./Account";
import Dropdown from "./Dropdown";
import GlobalSearchModal from "../GlobalSearch";
import logo from "@/../public/images/logo/logo.svg";
import logoLight from "@/../public/images/logo/logo-light.svg";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
import ThemeToggler from "../Common/Dashboard/Header/ThemeToggler";

const Header = (style: object) => {
  const [stickyMenu, setStickyMenu] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [navbarOpen, setNavbarOpen] = useState(false);
  const { data: session } = useSession();
  const pathUrl = usePathname();

  // Determine which menu data to use based on user role
  const currentMenuData = useMemo(() => {
    if (!session?.user) {
      // User is not logged in
      return menuData;
    }
    
    const userRole = session.user.role;
    
    if (userRole === "USER") {
      // User is logged in with USER role
      return privateSellerMenuData;
    } else if (userRole === "DEALER") {
      // User is logged in with DEALER or SALESMAN role
      return dealerMenuData;
    } else if( userRole === "SALESPERSON"){
      return salesPersonMenuData; 
    }
    
    // Fallback to default menu data
    return menuData;
  }, [session]);

  const handleStickyMenu = () => {
    setStickyMenu(window.scrollY > 0);
  };

  useEffect(() => {
    if (window.location.pathname === "/") {
      window.addEventListener("scroll", onScroll);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleStickyMenu);
    return () => {
      window.removeEventListener("scroll", handleStickyMenu);
    };
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed left-0 top-0 z-50 w-full transition-all duration-300 ease-in-out",
          stickyMenu
            ? "border-b bg-white/95 py-4 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-gray-950/95 dark:supports-[backdrop-filter]:bg-gray-950/60"
            : "bg-transparent py-6"
        )}
      >
        <div
          className="container mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8"
          {...style}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center z-50">
            <Image
              src={logo}
              alt="Logo"
              className="hidden h-8 w-auto dark:block"
            />
            <Image
              src={logoLight}
              alt="Logo"
              className="h-8 w-auto dark:hidden"
            />
          </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden xl:flex">
            <NavigationMenuList className="gap-1">
              {currentMenuData?.map((item: MenuType, key) =>
                !item?.path && item?.submenu ? (
                  <Dropdown
                    key={key}
                    stickyMenu={stickyMenu}
                    item={item}
                    setNavbarOpen={setNavbarOpen}
                  />
                ) : (
                  <NavigationMenuItem key={key}>
                    <Link
                      href={
                        item?.path
                          ? item?.path.includes("#") && !item?.newTab
                            ? `/${item?.path}`
                            : item?.path
                          : ""
                      }
                      target={item?.newTab ? "_blank" : ""}
                      rel={item?.newTab ? "noopener noreferrer" : ""}
                      legacyBehavior
                      passHref
                    >
                      <NavigationMenuLink
                        className={cn(
                          navigationMenuTriggerStyle(),
                          pathUrl === item?.path &&
                            "bg-primary/10 text-primary dark:bg-primary/20",
                          item?.path?.startsWith("#") && "menu-scroll"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          {item?.icon && (
                            <span className="h-4 w-4 flex items-center justify-center flex-shrink-0 -mt-0.5 [&>svg]:h-4 [&>svg]:w-4">
                              {item.icon}
                            </span>
                          )}
                          {item?.title}
                        </span>
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                )
              )}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Search Button */}
            {/* <Button
              variant="ghost"
              size="icon"
              className="hidden sm:flex"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button> */}

            {/* Theme Switcher */}
            <ThemeToggler />

            {/* Auth Buttons / Account */}
            {session?.user ? (
              <div className="hidden xl:block">
                <Account navbarOpen={navbarOpen} />
              </div>
            ) : (
              <div className="hidden items-center gap-2 xl:flex">
                <Button variant="ghost" asChild>
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button asChild>
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu */}
            <Sheet open={navbarOpen} onOpenChange={setNavbarOpen}>
              <SheetTrigger asChild className="xl:hidden">
                <Button variant="ghost" size="icon" aria-label="Toggle menu">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle>
                    <Image
                      src={logoLight}
                      alt="Logo"
                      className="hidden h-8 w-auto dark:block"
                    />
                    <Image
                      src={logo}
                      alt="Logo"
                      className="h-8 w-auto dark:hidden"
                    />
                  </SheetTitle>
                </SheetHeader>

                <nav className="mt-8 flex flex-col gap-4">
                  {currentMenuData?.map((item: MenuType, key) =>
                    !item?.path && item?.submenu ? (
                      <Dropdown
                        key={key}
                        stickyMenu={stickyMenu}
                        item={item}
                        setNavbarOpen={setNavbarOpen}
                      />
                    ) : (
                      <Link
                        key={key}
                        href={
                          item?.path
                            ? item?.path.includes("#") && !item?.newTab
                              ? `/${item?.path}`
                              : item?.path
                            : ""
                        }
                        target={item?.newTab ? "_blank" : ""}
                        rel={item?.newTab ? "noopener noreferrer" : ""}
                        onClick={() => setNavbarOpen(false)}
                        className={cn(
                          "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                          pathUrl === item?.path &&
                            "bg-primary/10 text-primary dark:bg-primary/20"
                        )}
                      >
                        {item?.icon && (
                          <span className="h-5 w-5 flex items-center justify-center flex-shrink-0 [&>svg]:h-5 [&>svg]:w-5">
                            {item.icon}
                          </span>
                        )}
                        {item?.title}
                      </Link>
                    )
                  )}

                  <div className="mt-4 border-t pt-4">
                    {session?.user ? (
                      <Account navbarOpen={navbarOpen} />
                    ) : (
                      <div className="flex flex-col gap-2">
                        <Button variant="outline" asChild className="w-full">
                          <Link href="/auth/signin">Sign In</Link>
                        </Button>
                        <Button asChild className="w-full">
                          <Link href="/auth/signup">Sign Up</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <GlobalSearchModal
        searchModalOpen={searchModalOpen}
        setSearchModalOpen={setSearchModalOpen}
      />
    </>
  );
};

export default Header;
