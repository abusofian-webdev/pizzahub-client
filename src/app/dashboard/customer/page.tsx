"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  UserCog,
  LogOut,
  Pencil,
  UtensilsCrossed,
  ArrowRight,
} from "lucide-react";

interface CustomerOrder {
  _id?: string;
  id?: string;
  status?: string;
  itemName?: string;
  vendorName?: string;
  deliveryDate?: string;
  deliveryAddress?: string;
  totalPrice?: number;
  totalAmount?: number;
  price?: number;
  createdAt?: string;
}

function readLocalDemoOrders(): CustomerOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("pizzahub_demo_orders");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CustomerDashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/sign-in");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    let active = true;

    async function fetchOrders() {
      const localOrders = readLocalDemoOrders();

      try {
        setLoadingOrders(true);
        const res = await api.get("/orders/my-orders");
        const apiOrders: CustomerOrder[] = Array.isArray(res.data)
          ? res.data
          : res.data?.orders || res.data?.data || [];

        const seenIds = new Set(
          localOrders.map((o) => String(o._id || o.id || "")).filter(Boolean)
        );
        const uniqueApiOrders = apiOrders.filter((o) => {
          const id = String(o._id || o.id || "");
          return !id || !seenIds.has(id);
        });

        if (active) setOrders([...localOrders, ...uniqueApiOrders]);
      } catch {
        if (active) setOrders(localOrders);
      } finally {
        if (active) setLoadingOrders(false);
      }
    }

    if (user) {
      fetchOrders();
    } else {
      setLoadingOrders(false);
    }

    const handleStorage = () => {
      if (active) {
        setOrders((prev) => {
          const localOrders = readLocalDemoOrders();
          const localIds = new Set(
            localOrders.map((o) => String(o._id || o.id || "")).filter(Boolean)
          );
          const rest = prev.filter((o) => {
            const id = String(o._id || o.id || "");
            return id && !id.startsWith("ord-") && !localIds.has(id);
          });
          return [...localOrders, ...rest];
        });
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleStorage);

    return () => {
      active = false;
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleStorage);
    };
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const firstName = user.name?.split(" ")[0] || "there";
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => (o.status || "").toLowerCase() === "pending"
  ).length;
  const acceptedOrders = orders.filter((o) =>
    ["accepted", "approved", "confirmed", "completed", "delivered"].includes(
      (o.status || "").toLowerCase()
    )
  ).length;
  const rejectedOrders = orders.filter((o) =>
    ["rejected", "cancelled", "canceled"].includes((o.status || "").toLowerCase())
  ).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF7F5] dark:bg-[#140D0C] text-[#1F1412] dark:text-[#FFFBF5] flex flex-col md:flex-row">
      {/* Left Sidebar */}
      <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-[#EAE2DC] dark:border-[#33211E] bg-[#FCF9F7] dark:bg-[#1F1412] flex flex-col justify-between p-5">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.image || ""} alt={user.name || "User"} />
              <AvatarFallback className="bg-[#D92B2B] text-white font-semibold">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-[#7A6A65] dark:text-[#C7B2AC]">
                customer account
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="px-3 text-[11px] font-semibold tracking-wider uppercase text-[#9A8A84] dark:text-[#9E8A84]">
              Workspace
            </p>
            <Link
              href="/dashboard/customer"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium bg-[#F1ECE8] dark:bg-[#2A1B18] text-[#1F1412] dark:text-[#FFFBF5]"
            >
              <LayoutDashboard className="h-4 w-4 text-[#D92B2B]" />
              <span>Overview</span>
            </Link>
            <Link
              href="/dashboard/customer/orders"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#5C4E4A] dark:text-[#C7B2AC] hover:bg-[#F1ECE8]/70 dark:hover:bg-[#2A1B18]/70"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>My Orders</span>
            </Link>
            <Link
              href="/dashboard/customer/wishlist"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#5C4E4A] dark:text-[#C7B2AC] hover:bg-[#F1ECE8]/70 dark:hover:bg-[#2A1B18]/70"
            >
              <Heart className="h-4 w-4" />
              <span>Favorites</span>
            </Link>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-[#EAE2DC] dark:border-[#33211E] space-y-2">
          <p className="text-[11px] text-[#9A8A84] dark:text-[#9E8A84] px-2">
            Made for the neighborhood
          </p>
          <Link
            href="/dashboard/customer/profile"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-[#5C4E4A] dark:text-[#C7B2AC] hover:bg-[#F1ECE8]/70 dark:hover:bg-[#2A1B18]/70"
          >
            <UserCog className="h-4 w-4" />
            <span>Profile settings</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-[#5C4E4A] dark:text-[#C7B2AC] hover:bg-[#F1ECE8]/70 dark:hover:bg-[#2A1B18]/70 text-left"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-6 sm:px-10 py-8 space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C85A4A] dark:text-[#EF4444]">
              Your Pizza Nights
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Good {firstName}, here&apos;s the scoop.
            </h1>
            <p className="text-sm text-[#7A6A65] dark:text-[#C7B2AC]">
              Your orders and all the good stuff in one place.
            </p>
          </div>

          <Link
            href="/dashboard/customer/profile"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2D8D2] dark:border-[#33211E] bg-white dark:bg-[#1F1412] px-4 py-2 text-sm font-medium hover:bg-[#F7F2EF] dark:hover:bg-[#2A1B18] transition"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit profile</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] p-5 space-y-2">
            <p className="text-xs font-medium text-[#7A6A65] dark:text-[#C7B2AC]">
              Total orders
            </p>
            <p className="text-3xl font-bold">{totalOrders}</p>
            <p className="text-xs text-[#9A8A84]">All-time history</p>
          </div>

          <div className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] p-5 space-y-2">
            <p className="text-xs font-medium text-[#7A6A65] dark:text-[#C7B2AC]">
              Pending
            </p>
            <p className="text-3xl font-bold">{pendingOrders}</p>
            <p className="text-xs text-[#9A8A84]">Awaiting confirmation</p>
          </div>

          <div className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] p-5 space-y-2">
            <p className="text-xs font-medium text-[#7A6A65] dark:text-[#C7B2AC]">
              Accepted
            </p>
            <p className="text-3xl font-bold">{acceptedOrders}</p>
            <p className="text-xs text-[#9A8A84]">Being prepared or in</p>
          </div>

          <div className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] p-5 space-y-2">
            <p className="text-xs font-medium text-[#7A6A65] dark:text-[#C7B2AC]">
              Rejected / cancelled
            </p>
            <p className="text-3xl font-bold">{rejectedOrders}</p>
            <p className="text-xs text-[#9A8A84]">Not completed</p>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Your recent orders</h2>
              <p className="text-xs text-[#7A6A65] dark:text-[#C7B2AC]">
                A quick look at what&apos;s happening.
              </p>
            </div>
            <Link
              href="/dashboard/customer/orders"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#5C4E4A] dark:text-[#C7B2AC] hover:text-[#D92B2B]"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingOrders ? (
            <Skeleton className="h-56 w-full rounded-2xl" />
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] py-14 px-6 text-center space-y-3">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6F1EE] dark:bg-[#2A1B18] text-[#7A6A65] dark:text-[#C7B2AC]">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <p className="text-base font-semibold">
                Nothing on the table just yet.
              </p>
              <p className="text-sm text-[#7A6A65] dark:text-[#C7B2AC] max-w-md mx-auto">
                Pick your next favorite and place your first order.
              </p>
              <div className="pt-2">
                <Button
                  onClick={() => router.push("/menu")}
                  className="bg-[#3B3331] hover:bg-[#241E1C] text-white rounded-xl px-5"
                >
                  Browse the menu
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] divide-y divide-[#EAE2DC] dark:divide-[#33211E]">
              {orders.slice(0, 5).map((order, idx) => {
                const amount =
                  typeof order.totalPrice === "number"
                    ? order.totalPrice
                    : typeof order.totalAmount === "number"
                    ? order.totalAmount
                    : typeof order.price === "number"
                    ? order.price
                    : null;

                return (
                  <div
                    key={order._id || order.id || idx}
                    className="flex items-center justify-between px-5 py-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold">
                        {order.itemName || "Pizza Order"}
                      </p>
                      <p className="text-xs text-[#7A6A65] dark:text-[#C7B2AC] capitalize">
                        Status: {order.status || "pending"}
                        {order.vendorName ? ` · ${order.vendorName}` : ""}
                      </p>
                    </div>
                    {amount !== null && (
                      <p className="font-semibold">${amount.toFixed(2)}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}