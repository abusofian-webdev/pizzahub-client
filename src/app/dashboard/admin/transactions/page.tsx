"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { Transaction, User } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function loadTransactions() {
      try {
        setLoading(true);
        const res = await api.get("/admin/transactions");
        const list: Transaction[] = Array.isArray(res.data)
          ? res.data
          : res.data?.transactions || [];
        if (active) {
          setTransactions(list);
        }
      } catch {
        if (active) {
          setTransactions([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadTransactions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell allowedRole="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Platform Transactions
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Read-only record of vendor subscription payments.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <Card className="p-10 text-center border-[#F2E4D5] dark:border-[#33211E]">
            <p className="font-semibold">No transactions recorded yet.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => {
              const vendorObj =
                typeof tx.vendorId === "object" && tx.vendorId !== null
                  ? (tx.vendorId as User)
                  : null;

              return (
                <Card
                  key={tx._id}
                  className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
                >
                  <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                          {vendorObj?.businessName ||
                            vendorObj?.name ||
                            "Vendor Account"}
                        </span>
                        <Badge className="capitalize">{tx.plan}</Badge>
                        <Badge variant="outline" className="uppercase">
                          {tx.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                        Session: {tx.stripeSessionId} • Date:{" "}
                        {tx.createdAt
                          ? new Date(tx.createdAt).toLocaleDateString()
                          : "N/A"}
                      </p>
                    </div>

                    <span className="text-base font-bold text-[#D92B2B]">
                      {tx.currency?.toUpperCase() || "BDT"} {tx.amount}
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}