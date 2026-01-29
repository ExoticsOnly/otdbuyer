"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Menu, MapPin, Sparkles } from "lucide-react";
import Logo from "@/../public/assets/logo/logo.svg";
import { useEffect, useState, useMemo, useRef } from "react";


import { Menu as MenuType } from "@/types/menu";
import {
  menuData,
  privateSellerMenuData,
  dealerMenuData,
  salesPersonMenuData,
} from "./menuData";
import { onScroll } from "@/libs/scrollActive";
import Account from "./Account";
import Dropdown from "./Dropdown";
import GlobalSearchModal from "../GlobalSearch";
import logo from "@/../public/images/logo/logo.svg";
import logoLight from "@/../public/images/logo/logo-light.svg";
import { useZipCode } from "@/app/context/ZipCodeContext";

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
import Notifications from "../Common/Dashboard/Header/NotificationMenu/Notifications";

const Header = (style: object) => {
  const [stickyMenu, setStickyMenu] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [navbarOpen, setNavbarOpen] = useState(false);

  const { zipCode, setZipCode } = useZipCode();
  const router = useRouter();

  const { data: session } = useSession();
  const pathUrl = usePathname();

  const ZIP_RELOAD_KEY = "otd:last_zip_reload";

const lastReloadedZipRef = useRef<string | null>(null);

useEffect(() => {
  // Prevent reload loops on page load when zip is already 5 digits.
  lastReloadedZipRef.current = sessionStorage.getItem(ZIP_RELOAD_KEY);
}, []);

const handleZipChange = (raw: string) => {
  const next = raw.replace(/\D/g, "").slice(0, 5);
  setZipCode(next);

  // Reload only when user completes a *new* 5-digit zip.
  if (next.length === 5 && next !== lastReloadedZipRef.current) {
    lastReloadedZipRef.current = next;
    sessionStorage.setItem(ZIP_RELOAD_KEY, next);
    window.location.reload();
  }
};


  const currentMenuData = useMemo(() => {
    if (!session?.user) return menuData;

    const userRole = session.user.role;
    if (userRole === "USER") return privateSellerMenuData;
    if (userRole === "DEALER") return dealerMenuData;
    if (userRole === "SALESPERSON") return salesPersonMenuData;

    return menuData;
  }, [session]);

  useEffect(() => {
    if (window.location.pathname === "/") {
      window.addEventListener("scroll", onScroll);
    }
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleStickyMenu = () => setStickyMenu(window.scrollY > 0);
    window.addEventListener("scroll", handleStickyMenu);
    return () => window.removeEventListener("scroll", handleStickyMenu);
  }, []);

  // Reload page when zip code reaches 5 digits
  useEffect(() => {
    if (zipCode.length === 5) {
      // Small delay to ensure the context is updated
      const timer = setTimeout(() => {
        router.refresh();
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [zipCode, router]);

  return (
    <>
      <header
        className={cn(
          "fixed left-0 top-0 z-50 w-full transition-all duration-300 ease-in-out",
          stickyMenu
            ? "border-b bg-white/95 py-2.5 sm:py-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-gray-950/95 dark:supports-[backdrop-filter]:bg-gray-950/60"
            : "bg-transparent py-3 sm:py-4"
        )}
      >
        <div
          className={cn(
            "container mx-auto",
            // 3-column grid for even spacing
            "grid grid-cols-[auto_1fr_auto] items-center",
            // Progressive gaps that grow with screen size
            "gap-x-3 sm:gap-x-4 lg:gap-x-5 xl:gap-x-6 2xl:gap-x-8",
            // Consistent padding
            "px-3 sm:px-4 lg:px-5 xl:px-5 2xl:px-6"
          )}
          {...style}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center z-50 flex-shrink-0">
            <Logo className="block h-5 sm:h-6 xl:h-7 w-auto overflow-visible text-black dark:text-white" />
          </Link>

          {/* Center Nav - scales down at smaller widths */}
          <div className="hidden xl:flex justify-center min-w-0"> 
            <NavigationMenu>
              <NavigationMenuList className="gap-0.5 xl:gap-1 2xl:gap-2">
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
                            // Progressive padding and height that grows with screen size
                            "px-2 xl:px-2.5 2xl:px-4",
                            "py-1 xl:py-1.5",
                            "h-7 xl:h-8",
                            // Text scales from tiny to small
                            "text-[10px] xl:text-[11px] 2xl:text-[9px]",
                            "whitespace-nowrap",
                            pathUrl === item?.path &&
                              "bg-primary/10 text-primary dark:bg-primary/20",
                            item?.path?.startsWith("#") && "menu-scroll"
                          )}
                        >
                          <span className="flex items-center gap-1">
                            {item?.icon && (
                              <span className="h-3 w-3 xl:h-3.5 xl:w-3.5 flex items-center justify-center flex-shrink-0 [&>svg]:h-3 [&>svg]:w-3 xl:[&>svg]:h-3.5 xl:[&>svg]:w-3.5">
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
          </div>

          {/* Right Side Actions - evenly spaced */}
          <div className="flex items-center justify-end gap-2 xl:gap-2.5 2xl:gap-3 flex-shrink-0">
            {/* AI Assistant Button - shifted left with negative margin */}
            <Button
              asChild
              className="hidden xl:flex h-8 xl:h-9 bg-gradient-to-r from-[#33a3ff] to-[#008CFF] hover:from-[#1a8fff] hover:to-[#0077d9] text-white font-medium gap-1 xl:gap-1.5 px-2 xl:px-3 2xl:px-4 shadow-sm hover:shadow-md transition-all duration-200 text-[10px] xl:text-[11px] 2xl:text-xs -ml-4 xl:-ml-6 2xl:-ml-8"
            >
              <Link href="/chat">
                <Sparkles className="w-3 h-3 xl:w-3.5 xl:h-3.5 2xl:w-4 2xl:h-4" />
                <span className="inline 2xl:hidden">AI</span>
                <span className="hidden 2xl:inline">AI Assistant</span>
              </Link>
            </Button>

            <Notifications role={session?.user?.role as string} />
            
            <ThemeToggler />

            {/* Account */}
            {session?.user ? (
              <div className="hidden xl:block">
                <Account navbarOpen={navbarOpen} />
              </div>
            ) : (
              <div className="hidden items-center gap-2 xl:flex">
                <Button variant="ghost" asChild className="h-8 xl:h-9 text-[10px] xl:text-[11px] 2xl:text-xs px-2 xl:px-3">
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button
                  asChild
                  className="h-8 xl:h-9 bg-[#008CFF] hover:bg-[#0077d9] text-white text-[10px] xl:text-[11px] 2xl:text-xs px-2 xl:px-3"
                >
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </div>
            )}

            {/* Separator */}
            <div className="hidden xl:block w-px h-5 xl:h-6 bg-border" />

            {/* Zip Code Input */}
            <div className="hidden xl:flex items-center gap-1 xl:gap-1.5 border border-border rounded-full flex-shrink-0 backdrop-blur bg-background/50 dark:bg-gray-900/50 px-1.5 xl:px-2 2xl:px-2.5 py-1 xl:py-1.5">
              <MapPin className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#008CFF] flex-shrink-0" />
              <input
                type="text"
                value={zipCode}
                onChange={(e) => handleZipChange(e.target.value)}

                placeholder="Zip"
                className="bg-transparent border-0 focus:outline-none font-medium text-[10px] xl:text-xs text-foreground placeholder:text-muted-foreground w-9 xl:w-12 2xl:w-14"
              />
            </div>

            {/* Mobile Menu */}
            <Sheet open={navbarOpen} onOpenChange={setNavbarOpen}>
              <SheetTrigger asChild className="xl:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Toggle menu"
                  className="h-9 w-9"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>

              <SheetContent
                side="right"
                className="w-[85vw] sm:w-[350px] md:w-[400px] overflow-y-auto"
              >
                <SheetHeader className="mb-6">
                  <SheetTitle className="flex items-start">
                    <Image
                      src={logo}
                      alt="Logo"
                      className="h-7 sm:h-8 w-auto dark:block hidden"
                    />
                    <Image
                      src={logoLight}
                      alt="Logo"
                      className="h-7 sm:h-8 w-auto dark:hidden"
                    />
                  </SheetTitle>
                </SheetHeader>

                {/* AI Assistant Button - Mobile */}
                <Button
                  asChild
                  className="w-full mb-4 h-11 sm:h-10 bg-gradient-to-r from-[#33a3ff] to-[#008CFF] hover:from-[#1a8fff] hover:to-[#0077d9] text-white font-medium gap-2 shadow-sm"
                >
                  <Link href="/chat" onClick={() => setNavbarOpen(false)}>
                    <Sparkles className="w-5 h-5 sm:w-4 sm:h-4" />
                    <span className="text-base sm:text-sm">AI Assistant</span>
                  </Link>
                </Button>

                {/* Zip Code Input - Mobile */}
                <div className="mb-4 flex items-center gap-2 px-3 py-2.5 bg-accent/50 border border-border rounded-lg">
                  <MapPin className="w-4 h-4 text-[#008CFF] flex-shrink-0" />
                  <input
                    type="text"
                    value={zipCode}
                   onChange={(e) => handleZipChange(e.target.value)}

                    placeholder="Enter Zip Code"
                    className="flex-1 bg-transparent border-0 focus:outline-none font-medium text-sm text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                <nav className="flex flex-col gap-2">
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
                          "flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] sm:text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
                          pathUrl === item?.path &&
                            "bg-primary/10 text-primary dark:bg-primary/20"
                        )}
                      >
                        {item?.icon && (
                          <span className="h-5 w-5 flex items-center justify-center flex-shrink-0 [&>svg]:h-5 [&>svg]:w-5">
                            {item.icon}
                          </span>
                        )}
                        <span className="truncate">{item?.title}</span>
                      </Link>
                    )
                  )}

                  <div className="mt-4 border-t pt-4">
                    {session?.user ? (
                      <Account navbarOpen={navbarOpen} />
                    ) : (
                      <div className="flex flex-col gap-3">
                        <Button
                          variant="outline"
                          asChild
                          className="w-full h-11 text-base sm:text-sm sm:h-10"
                        >
                          <Link href="/auth/signin">Sign In</Link>
                        </Button>
                        <Button
                          asChild
                          className="w-full h-11 text-base sm:text-sm sm:h-10 bg-[#008CFF] dark:bg-[#008CFF] hover:bg-[#0077d9]"
                        >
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
