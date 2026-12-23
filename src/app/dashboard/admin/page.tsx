"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { User, MenuItem, Transaction } from "@/types";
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

export default function AdminOverviewPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function loadAdminStats() {
      try {
        setLoading(true);
        const [usersRes, itemsRes, txRes] = await Promise.allSettled([
          api.get("/admin/users"),
          api.get("/admin/products"),
          api.get("/admin/transactions"),
        ]);

        const uList: User[] =
          usersRes.status === "fulfilled"
            ? Array.isArray(usersRes.value.data)
              ? usersRes.value.data
              : usersRes.value.data?.users || []
            : [];

        const iList: MenuItem[] =
          itemsRes.status === "fulfilled"
            ? Array.isArray(itemsRes.value.data)
              ? itemsRes.value.data
              : itemsRes.value.data?.items ||
                itemsRes.value.data?.products ||
                []
            : [];

        const tList: Transaction[] =
          txRes.status === "fulfilled"
            ? Array.isArray(txRes.value.data)
              ? txRes.value.data
              : txRes.value.data?.transactions || []
            : [];

        if (active) {
          setUsers(uList);
          setItems(iList);
          setTransactions(tList);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAdminStats();
    return () => {
      active = false;
    };
  }, []);

  const totalUsers = users.length;
  const totalVendors = users.filter((u) => u.role === "vendor").length;
  const totalCustomers = users.filter((u) => u.role === "customer").length;
  const totalMenuItems = items.length;
  const pendingMenuItems = items.filter((i) => i.status === "pending").length;
  const totalTransactions = transactions.length;

  const chartData = [
    { name: "Users", count: totalUsers },
    { name: "Vendors", count: totalVendors },
    { name: "Customers", count: totalCustomers },
    { name: "Menu Items", count: totalMenuItems },
    { name: "Pending Items", count: pendingMenuItems },
    { name: "Transactions", count: totalTransactions },
  ];

  return (
    <DashboardShell allowedRole="admin">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Admin Overview
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Platform-wide summary of users, menu approvals, and subscription transactions.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                    Total Registered Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{totalUsers}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[#F97316]">
                    Total Vendors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{totalVendors}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-emerald-600">
                    Total Customers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{totalCustomers}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                    Total Menu Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{totalMenuItems}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-amber-600">
                    Pending Menu Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{pendingMenuItems}</p>
                </CardContent>
              </Card>

              <Card className="border-[#F2E4D5] dark:border-[#33211E]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[#D92B2B]">
                    Total Transactions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{totalTransactions}</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
              <CardHeader>
                <CardTitle className="text-base">Platform Metrics Overview</CardTitle>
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