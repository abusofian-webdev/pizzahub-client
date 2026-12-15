"use client";

import React, { useEffect, useState, useCallback } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { Order, MenuItem, User } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string>("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/orders/vendor-orders");
      const list: Order[] = Array.isArray(res.data)
        ? res.data
        : res.data?.orders || [];
      setOrders(list);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleDecision = async (orderId: string, action: "accepted" | "rejected") => {
    try {
      setUpdatingId(orderId);
      await api.patch(`/orders/${orderId}/status`, { status: action });
      toast.success(`Order ${action}!`);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: action } : o))
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to update order status.";
      toast.error(msg);
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <DashboardShell allowedRole="vendor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Customer Orders
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Review incoming orders and accept or reject pending requests once.
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card className="p-10 text-center border-[#F2E4D5] dark:border-[#33211E]">
            <p className="font-semibold">No customer orders yet.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const itemObj =
                typeof order.itemId === "object" && order.itemId !== null
                  ? (order.itemId as MenuItem)
                  : null;
              const customerObj =
                typeof order.customerId === "object" && order.customerId !== null
                  ? (order.customerId as User)
                  : null;

              return (
                <Card
                  key={order._id}
                  className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
                >
                  <CardContent className="p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-base">
                          {itemObj?.itemName || "Pizza Order"}
                        </h3>
                        <Badge className="capitalize">{order.status}</Badge>
                      </div>
                      <p className="text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                        Customer: <strong>{customerObj?.name || "Customer"}</strong> (
                        {customerObj?.email || "N/A"})
                      </p>
                      <p className="text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                        Delivery Date: <strong>{order.deliveryDate?.slice(0, 10)}</strong> • Address:{" "}
                        <strong>{order.deliveryAddress}</strong>
                      </p>
                      {order.message && (
                        <p className="text-xs italic text-[#6B5752] dark:text-[#C7B2AC]">
                          &ldquo;{order.message}&rdquo;
                        </p>
                      )}
                    </div>

                    {order.status === "pending" && (
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          disabled={updatingId === order._id}
                          onClick={() => handleDecision(order._id, "accepted")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                        >
                          <Check className="h-4 w-4" />
                          <span>Accept</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={updatingId === order._id}
                          onClick={() => handleDecision(order._id, "rejected")}
                          className="gap-1"
                        >
                          <X className="h-4 w-4" />
                          <span>Reject</span>
                        </Button>
                      </div>
                    )}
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