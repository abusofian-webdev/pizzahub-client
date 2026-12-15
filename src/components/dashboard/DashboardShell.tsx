"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ShoppingBag,
  PlusCircle,
  Utensils,
  ClipboardList,
  Crown,
  Users,
  Receipt,
  UserCog,
  Heart,
  Menu,
  LogOut,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/customer/orders", icon: ShoppingBag },
    { label: "Favorites", href: "/dashboard/customer/wishlist", icon: Heart },
    { label: "Profile Settings", href: "/dashboard/customer/profile", icon: UserCog },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
    { label: "My Menu Items", href: "/dashboard/vendor/menu", icon: Utensils },
    { label: "Add Menu Item", href: "/dashboard/vendor/add-item", icon: PlusCircle },
    { label: "Customer Orders", href: "/dashboard/vendor/orders", icon: ClipboardList },
    { label: "Subscription", href: "/dashboard/vendor/subscription", icon: Crown },
    { label: "Profile Settings", href: "/dashboard/vendor/profile", icon: UserCog },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Manage Menu Items", href: "/dashboard/admin/menu", icon: Utensils },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
  ],
};

interface DashboardShellProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export default function DashboardShell({ allowedRole, children }: DashboardShellProps) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    if (user.role !== allowedRole) {
      if (user.role === "admin") {
        router.replace("/dashboard/admin");
      } else if (user.role === "vendor") {
        router.replace("/dashboard/vendor");
      } else {
        router.replace("/dashboard/customer");
      }
    }
  }, [user, loading, allowedRole, router]);

  if (loading || !user || user.role !== allowedRole) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const navItems = ROLE_NAV_ITEMS[allowedRole];

  const renderSidebarContent = () => (
    <div className="flex flex-col justify-between h-full py-6 px-4">
      <div className="space-y-6">
        {/* User Profile Summary */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FFFBF5] dark:bg-[#140D0C] border border-[#F2E4D5] dark:border-[#33211E]">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.image || ""} alt={user.name} />
            <AvatarFallback className="bg-[#D92B2B] text-white font-semibold">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user.name}</p>
            <p className="text-xs text-[#6B5752] dark:text-[#C7B2AC] capitalize">
              {user.role} Dashboard
            </p>
          </div>
        </div>

        {/* Role Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#D92B2B] text-white"
                    : "text-[#1F1412]/80 dark:text-[#FFFBF5]/80 hover:bg-[#FFFBF5] dark:hover:bg-[#140D0C]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <Button
        variant="outline"
        onClick={logout}
        className="w-full justify-start gap-2 text-[#D92B2B] border-[#F2E4D5] dark:border-[#33211E] mt-6"
      >
        <LogOut className="h-4 w-4" />
        <span>Logout</span>
      </Button>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        {/* Mobile/Tablet Top Bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
          <span className="font-semibold capitalize">{allowedRole} Dashboard</span>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5"
              )}
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              {renderSidebarContent()}
            </SheetContent>
          </Sheet>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </div>
    </div>
  );
}