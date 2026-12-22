"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  UtensilsCrossed,
  Trash2,
  ArrowLeft,
  XCircle,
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
  isLocalDemo?: boolean;
}

function readLocalDemoOrders(): CustomerOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("pizzahub_demo_orders");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((o) => ({ ...o, isLocalDemo: true }));
  } catch {
    return [];
  }
}

function getOrderAmount(order: CustomerOrder): number {
  if (typeof order.totalPrice === "number") return order.totalPrice;
  if (typeof order.totalAmount === "number") return order.totalAmount;
  if (typeof order.price === "number") return order.price;
  return 0;
}

function getStatusBadgeClass(status: string): string {
  const st = status.toLowerCase();
  if (["cancelled", "canceled", "rejected"].includes(st)) {
    return "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900";
  }
  if (st === "pending") {
    return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900";
  }
  return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900";
}

export default function CustomerOrdersPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [filter, setFilter] = useState<"all" | "confirmed" | "pending" | "cancelled">("all");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/sign-in");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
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
        const uniqueApi = apiOrders.filter((o) => {
          const id = String(o._id || o.id || "");
          return !id || !seenIds.has(id);
        });

        if (active) setOrders([...localOrders, ...uniqueApi]);
      } catch {
        if (active) setOrders(localOrders);
      } finally {
        if (active) setLoadingOrders(false);
      }
    }

    if (user) {
      loadOrders();
    } else {
      setLoadingOrders(false);
    }

    const syncLocal = () => {
      if (!active) return;
      const localOrders = readLocalDemoOrders();
      setOrders((prev) => {
        const localIds = new Set(
          localOrders.map((o) => String(o._id || o.id || "")).filter(Boolean)
        );
        const apiOnly = prev.filter((o) => {
          const id = String(o._id || o.id || "");
          return !o.isLocalDemo && (!id || !localIds.has(id));
        });
        return [...localOrders, ...apiOnly];
      });
    };

    window.addEventListener("storage", syncLocal);
    window.addEventListener("focus", syncLocal);
    return () => {
      active = false;
      window.removeEventListener("storage", syncLocal);
      window.removeEventListener("focus", syncLocal);
    };
  }, [user]);

  const handleCancelOrder = async (order: CustomerOrder) => {
    const orderId = String(order._id || order.id || "");
    if (!orderId) return;

    if (order.isLocalDemo) {
      try {
        const current = readLocalDemoOrders();
        const updated = current.map((o) =>
          String(o._id || o.id) === orderId ? { ...o, status: "Cancelled" } : o
        );
        localStorage.setItem("pizzahub_demo_orders", JSON.stringify(updated));
        setOrders((prev) =>
          prev.map((o) =>
            String(o._id || o.id) === orderId ? { ...o, status: "Cancelled" } : o
          )
        );
      } catch {
        
      }
      return;
    }

    try {
      await api.patch(`/orders/${orderId}`, { status: "cancelled" });
    } catch {
      
    }

    setOrders((prev) =>
      prev.map((o) =>
        String(o._id || o.id) === orderId ? { ...o, status: "Cancelled" } : o
      )
    );
  };

  const handleRemoveDemoOrder = (orderId?: string) => {
    if (!orderId) return;
    try {
      const current = readLocalDemoOrders();
      const next = current.filter((o) => String(o._id || o.id) !== String(orderId));
      localStorage.setItem("pizzahub_demo_orders", JSON.stringify(next));
      setOrders((prev) => prev.filter((o) => String(o._id || o.id) !== String(orderId)));
    } catch {
      // ignore
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const st = (order.status || "pending").toLowerCase();
      if (filter === "all") return true;
      if (filter === "confirmed") {
        return ["confirmed", "accepted", "approved", "completed", "delivered"].includes(st);
      }
      if (filter === "pending") return st === "pending";
      if (filter === "cancelled") {
        return ["rejected", "cancelled", "canceled"].includes(st);
      }
      return true;
    });
  }, [orders, filter]);

  if (authLoading || !user) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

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
            <p className="px-3 text-[11px] font-semibold tracking-wider uppercase text-[#9A8A84]">
              Workspace
            </p>
            <Link
              href="/dashboard/customer"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#5C4E4A] dark:text-[#C7B2AC] hover:bg-[#F1ECE8]/70 dark:hover:bg-[#2A1B18]/70"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Overview</span>
            </Link>
            <Link
              href="/dashboard/customer/orders"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium bg-[#F1ECE8] dark:bg-[#2A1B18] text-[#1F1412] dark:text-[#FFFBF5]"
            >
              <ShoppingBag className="h-4 w-4 text-[#D92B2B]" />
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
      <main className="flex-1 min-w-0 px-6 sm:px-10 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/dashboard/customer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A6A65] hover:text-[#D92B2B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Overview</span>
            </Link>
            <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
            <p className="text-sm text-[#7A6A65] dark:text-[#C7B2AC]">
              All your confirmed and recent PizzaHub orders ({orders.length}).
            </p>
          </div>

          <Button
            onClick={() => router.push("/menu")}
            className="bg-[#D92B2B] hover:bg-[#B91C1C] text-white rounded-xl"
          >
            Order More Pizza
          </Button>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(["all", "confirmed", "pending", "cancelled"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                filter === tab
                  ? "bg-[#D92B2B] text-white shadow-sm"
                  : "bg-white dark:bg-[#1F1412] text-[#5C4E4A] dark:text-[#C7B2AC] border border-[#EAE2DC] dark:border-[#33211E]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loadingOrders ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] py-16 px-6 text-center space-y-3">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6F1EE] dark:bg-[#2A1B18] text-[#7A6A65]">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <p className="text-base font-semibold">No orders in this view.</p>
            <p className="text-sm text-[#7A6A65] dark:text-[#C7B2AC]">
              Browse the menu and place an order to see it here.
            </p>
            <Button
              onClick={() => router.push("/menu")}
              className="bg-[#3B3331] hover:bg-[#241E1C] text-white rounded-xl"
            >
              Browse the menu
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order, idx) => {
              const orderId = String(order._id || order.id || `order-${idx}`);
              const amount = getOrderAmount(order);
              const statusText = order.status || "confirmed";
              const isCancelled = ["cancelled", "canceled", "rejected"].includes(
                statusText.toLowerCase()
              );

              return (
                <div
                  key={orderId}
                  className="rounded-2xl border border-[#EAE2DC] dark:border-[#33211E] bg-white dark:bg-[#1F1412] p-5 shadow-[0_8px_24px_rgba(31,20,18,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold">
                        {order.itemName || "Pizza Order"}
                      </h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                          statusText
                        )}`}
                      >
                        {statusText}
                      </span>
                      {order.isLocalDemo && (
                        <span className="rounded-full bg-[#F6F1EE] dark:bg-[#2A1B18] text-[#6B5752] dark:text-[#C7B2AC] px-2.5 py-0.5 text-[11px] font-medium">
                          Demo Order
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#7A6A65] dark:text-[#C7B2AC]">
                      {order.vendorName || "PizzaHub Kitchen"}
                      {order.deliveryDate ? ` · Delivery: ${order.deliveryDate}` : ""}
                      {order.deliveryAddress ? ` · ${order.deliveryAddress}` : ""}
                    </p>
                    {order.createdAt && (
                      <p className="text-[11px] text-[#9A8A84]">
                        Placed: {new Date(order.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <p className="text-lg font-bold">${amount.toFixed(2)}</p>

                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 transition"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}

                    {order.isLocalDemo && (
                      <button
                        type="button"
                        onClick={() => handleRemoveDemoOrder(orderId)}
                        aria-label="Remove demo order"
                        className="rounded-lg p-2 text-[#7A6A65] hover:bg-red-50 hover:text-[#D92B2B] transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}