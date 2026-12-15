"use client";

import React, { useEffect, useState, useCallback } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { Order, MenuItem, User } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { XCircle, Calendar, MapPin, Store } from "lucide-react";
import { toast } from "sonner";

function OrderTimeline({ status }: { status: Order["status"] }) {
  if (status === "cancelled" || status === "rejected") {
    return (
      <div className="text-xs font-medium text-[#D92B2B] bg-red-50 dark:bg-red-950/30 px-3 py-1.5 rounded-md inline-block">
        Timeline Ended: Order {status.toUpperCase()}
      </div>
    );
  }

  const steps = ["Placed", "Pending Review", "Accepted"];
  const activeIndex = status === "accepted" ? 2 : 1;

  return (
    <div className="flex items-center gap-2 text-xs pt-1">
      {steps.map((label, idx) => {
        const done = idx <= activeIndex;
        return (
          <React.Fragment key={label}>
            <span
              className={`px-2.5 py-1 rounded-full font-medium ${
                done
                  ? "bg-[#F97316] text-white"
                  : "bg-muted text-[#6B5752] dark:text-[#C7B2AC]"
              }`}
            >
              {label}
            </span>
            {idx < steps.length - 1 && (
              <span className="h-0.5 w-4 bg-[#F2E4D5] dark:bg-[#33211E]" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [cancellingId, setCancellingId] = useState<string>("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/orders/my-orders");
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

  const handleCancelOrder = async (orderId: string) => {
    try {
      setCancellingId(orderId);
      await api.patch(`/orders/${orderId}/cancel`);
      toast.success("Order cancelled successfully.");
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: "cancelled" } : o))
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to cancel order.";
      toast.error(msg);
    } finally {
      setCancellingId("");
    }
  };

  return (
    <DashboardShell allowedRole="customer">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            My Orders
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            View delivery details, track order timeline, or cancel pending orders.
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full rounded-xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card className="p-10 text-center border-[#F2E4D5] dark:border-[#33211E]">
            <p className="font-semibold">You haven&apos;t placed any orders yet.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const itemObj =
                typeof order.itemId === "object" && order.itemId !== null
                  ? (order.itemId as MenuItem)
                  : null;
              const vendorObj =
                typeof order.vendorId === "object" && order.vendorId !== null
                  ? (order.vendorId as User)
                  : null;

              const imgSrc =
                itemObj?.images && itemObj.images[0]
                  ? itemObj.images[0]
                  : "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80";

              return (
                <Card
                  key={order._id}
                  className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
                >
                  <CardContent className="p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={imgSrc}
                        alt={itemObj?.itemName || "Pizza Item"}
                        className="h-20 w-24 rounded-lg object-cover shrink-0 border border-[#F2E4D5]"
                      />
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-base">
                            {itemObj?.itemName || "Menu Item"}
                          </h3>
                          <Badge className="capitalize">{order.status}</Badge>
                          {itemObj?.price && (
                            <span className="text-sm font-bold text-[#D92B2B]">
                              ৳{itemObj.price}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                          <span className="inline-flex items-center gap-1">
                            <Store className="h-3.5 w-3.5 text-[#F97316]" />
                            {vendorObj?.businessName || vendorObj?.name || "Vendor"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#F97316]" />
                            Delivery: {order.deliveryDate?.slice(0, 10)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                            {order.deliveryAddress}
                          </span>
                        </div>

                        <p className="text-[11px] text-[#6B5752] dark:text-[#C7B2AC]">
                          Requested on:{" "}
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "Recently"}
                        </p>

                        <OrderTimeline status={order.status} />
                      </div>
                    </div>

                    {order.status === "pending" && (
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={cancellingId === order._id}
                        onClick={() => handleCancelOrder(order._id)}
                        className="shrink-0 gap-1.5"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>
                          {cancellingId === order._id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </span>
                      </Button>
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