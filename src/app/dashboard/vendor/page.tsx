"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { MenuItem, Order } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function VendorOverviewPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function loadVendorStats() {
      try {
        setLoading(true);
        const [menuRes, ordersRes] = await Promise.all([
          api.get("/products/my-items"),
          api.get("/orders/vendor-orders"),
        ]);

        const menuList: MenuItem[] = Array.isArray(menuRes.data)
          ? menuRes.data
          : menuRes.data?.items || menuRes.data?.products || [];
        const orderList: Order[] = Array.isArray(ordersRes.data)
          ? ordersRes.data
          : ordersRes.data?.orders || [];

        if (active) {
          setItems(menuList);
          setOrders(orderList);
        }
      } catch {
        if (active) {
          setItems([]);
          setOrders([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadVendorStats();
    return () => {
      active = false;
    };
  }, []);

  const totalItems = items.length;
  const activeItems = items.filter((i) => i.status === "approved").length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const acceptedOrders = orders.filter((o) => o.status === "accepted").length;
  const currentPlan = user?.subscriptionPlan || "free";

  const chartData = [
    { name: "Total Items", value: totalItems },
    { name: "Active Items", value: activeItems },
    { name: "Pending Orders", value: pendingOrders },
    { name: "Accepted Orders", value: acceptedOrders },
  ];

  return (
    <DashboardShell allowedRole="vendor">
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Vendor Overview
            </h1>
            <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
              {user?.businessName || user?.name} — manage your restaurant menu and orders.
            </p>
          </div>
          <Badge
            className={`capitalize text-sm px-3 py-1 ${
              currentPlan === "premium"
                ? "bg-[#F97316] text-white"
                : "bg-secondary text-secondary-foreground"
            }`}
          >
            Plan: {currentPlan}
          </Badge>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                    Total Menu Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{totalItems}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-emerald-600">
                    Active Menu Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{activeItems}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-amber-600">
                    Pending Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{pendingOrders}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[#D92B2B]">
                    Accepted Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{acceptedOrders}</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
              <CardHeader>
                <CardTitle className="text-base">Store Performance Snapshot</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#F97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardShell>
  );
}