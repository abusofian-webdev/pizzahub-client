"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Pizza,
  Menu,
  Sun,
  Moon,
  LayoutDashboard,
  User as UserIcon,
  LogOut,
  Heart,
  ChevronDown,
} from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const { theme, setTheme } = useTheme();
  const { wishlist } = useWishlist();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const normalizedRole =
    user?.role === "admin"
      ? "admin"
      : user?.role === "vendor"
      ? "vendor"
      : "customer";

  const displayRole = normalizedRole;

  const dashboardHref =
    normalizedRole === "admin"
      ? "/dashboard/admin"
      : normalizedRole === "vendor"
      ? "/dashboard/vendor"
      : "/dashboard/customer";

  const profileHref =
    normalizedRole === "admin"
      ? "/dashboard/admin"
      : normalizedRole === "vendor"
      ? "/dashboard/vendor/profile"
      : "/dashboard/customer/profile";

  const navLinkClass = (href: string) => {
    const isActive = mounted && pathname === href;
    return `text-sm font-medium transition-colors px-2 py-1 rounded-md ${
      isActive
        ? "text-[#D92B2B] dark:text-[#EF4444] font-semibold"
        : "text-[#1F1412]/80 dark:text-[#FFFBF5]/80 hover:text-[#D92B2B] dark:hover:text-[#EF4444]"
    }`;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#F2E4D5] dark:border-[#33211E] bg-[#FFFBF5]/95 dark:bg-[#140D0C]/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-[#D92B2B] dark:text-[#EF4444] shrink-0"
        >
          <span className="p-1.5 rounded-lg bg-[#D92B2B] text-white">
            <Pizza className="h-5 w-5" />
          </span>
          <span>PizzaHub</span>
        </Link>

        <nav className="hidden md:flex items-center gap-5">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/menu" className={navLinkClass("/menu")}>
            Browse Menu
          </Link>

          {mounted && !loading && user && (
            <>
              <Link href={dashboardHref} className={navLinkClass(dashboardHref)}>
                Dashboard
              </Link>
              {normalizedRole === "customer" && (
                <Link
                  href="/dashboard/customer/wishlist"
                  className={`${navLinkClass("/dashboard/customer/wishlist")} inline-flex items-center gap-1`}
                >
                  <Heart className="h-4 w-4 text-[#D92B2B]" />
                  <span>Favorites ({wishlist.length})</span>
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full text-[#1F1412] dark:text-[#FFFBF5]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-[#1F1412]" />
              )}
            </Button>
          )}

          {!mounted || loading ? (
            <div className="h-9 w-24 rounded-md bg-[#F2E4D5] dark:bg-[#33211E] animate-pulse" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "flex items-center gap-2 pl-2 pr-3 py-1.5 h-auto rounded-full bg-white dark:bg-[#1F1412] border-[#F2E4D5] dark:border-[#33211E] hover:bg-[#FFF5EB] dark:hover:bg-[#2A1B18]"
                )}
              >
                <Avatar className="h-7 w-7">
                  <AvatarImage src={user.image || ""} alt={user.name} />
                  <AvatarFallback className="bg-[#F97316] text-white text-xs font-semibold">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-sm font-medium max-w-30 truncate">
                  {user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-64 rounded-xl bg-[#FFF8F6] dark:bg-[#1F1412] text-[#1F1412] dark:text-[#FFFBF5] border border-[#F2E4D5] dark:border-[#33211E] shadow-[0_10px_30px_rgba(0,0,0,0.12)] p-2"
              >
                <DropdownMenuLabel className="flex flex-col px-2.5 py-2">
                  <span className="text-sm font-bold text-[#1F1412] dark:text-[#FFFBF5] truncate">
                    {user.name}
                  </span>
                  <span className="text-xs text-[#6B5752] dark:text-[#C7B2AC] truncate">
                    {user.email} · {displayRole}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1 bg-[#F2E4D5] dark:bg-[#33211E]" />
                <DropdownMenuItem
                  onClick={() => router.push(dashboardHref)}
                  className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium text-[#1F1412] dark:text-[#FFFBF5] hover:bg-[#FFF5EB] dark:hover:bg-[#2A1B18] focus:bg-[#FFF5EB] dark:focus:bg-[#2A1B18] flex items-center gap-2.5"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#6B5752] dark:text-[#C7B2AC]" />
                  <span>Dashboard</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push(profileHref)}
                  className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium text-[#1F1412] dark:text-[#FFFBF5] hover:bg-[#FFF5EB] dark:hover:bg-[#2A1B18] focus:bg-[#FFF5EB] dark:focus:bg-[#2A1B18] flex items-center gap-2.5"
                >
                  <UserIcon className="h-4 w-4 text-[#6B5752] dark:text-[#C7B2AC]" />
                  <span>Profile settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1 bg-[#F2E4D5] dark:bg-[#33211E]" />
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium text-[#6B5752] hover:bg-[#D92B2B]/10 focus:bg-[#D92B2B]/10 focus:text-[#D92B2B] flex items-center gap-2.5"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "bg-[#D92B2B] hover:bg-[#B91C1C] text-white"
                )}
              >
                Sign Up
              </Link>
            </div>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "md:hidden"
              )}
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-72 bg-[#FFFBF5] dark:bg-[#140D0C] border-l border-[#F2E4D5] dark:border-[#33211E]"
            >
              <div className="flex flex-col gap-4 mt-6">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="text-base font-medium py-1.5"
                >
                  Home
                </Link>
                <Link
                  href="/menu"
                  onClick={() => setOpen(false)}
                  className="text-base font-medium py-1.5"
                >
                  Browse Menu
                </Link>
                {mounted && user ? (
                  <>
                    <Link
                      href={dashboardHref}
                      onClick={() => setOpen(false)}
                      className="text-base font-medium py-1.5"
                    >
                      Dashboard ({displayRole})
                    </Link>
                    <Link
                      href={profileHref}
                      onClick={() => setOpen(false)}
                      className="text-base font-medium py-1.5"
                    >
                      Profile settings
                    </Link>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        setOpen(false);
                        logout();
                      }}
                      className="mt-2"
                    >
                      Sign out
                    </Button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2 mt-2">
                    <Link
                      href="/sign-in"
                      onClick={() => setOpen(false)}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setOpen(false)}
                      className={cn(
                        buttonVariants(),
                        "bg-[#D92B2B] hover:bg-[#B91C1C] text-white"
                      )}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}