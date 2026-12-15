"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { Order } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function CustomerOverviewPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function fetchOrders() {
      try {
        setLoading(true);
        const res = await api.get("/orders/my-orders");
        const list: Order[] = Array.isArray(res.data)
          ? res.data
          : res.data?.orders || [];
        if (active) {
          setOrders(list);
        }
      } catch {
        if (active) {
          setOrders([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  const totalCount = orders.length;
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const acceptedCount = orders.filter((o) => o.status === "accepted").length;
  const rejectedCount = orders.filter((o) => o.status === "rejected").length;
  const cancelledCount = orders.filter((o) => o.status === "cancelled").length;

  const chartData = [
    { name: "Pending", count: pendingCount },
    { name: "Accepted", count: acceptedCount },
    { name: "Rejected", count: rejectedCount },
    { name: "Cancelled", count: cancelledCount },
  ];

  return (
    <DashboardShell allowedRole="customer">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Customer Overview
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Track your pizza orders and order status summary.
          </p>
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
                    Total Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{totalCount}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-amber-600">
                    Pending Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{pendingCount}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-emerald-600">
                    Accepted Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{acceptedCount}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[#D92B2B]">
                    Rejected Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{rejectedCount}</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
              <CardHeader>
                <CardTitle className="text-base">Orders by Status</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#D92B2B" radius={[6, 6, 0, 0]} />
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