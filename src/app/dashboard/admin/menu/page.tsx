"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { MenuItem, ItemStatus, User } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, X, Trash2, Search } from "lucide-react";
import { toast } from "sonner";

export default function AdminManageMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const loadAllItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/products");
      const list: MenuItem[] = Array.isArray(res.data)
        ? res.data
        : res.data?.items || res.data?.products || [];
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllItems();
  }, [loadAllItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.itemName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [items, search, statusFilter]);

  const handleStatusChange = async (itemId: string, nextStatus: ItemStatus) => {
    try {
      await api.patch(`/admin/products/${itemId}/status`, { status: nextStatus });
      toast.success(`Item status updated to ${nextStatus}.`);
      setItems((prev) =>
        prev.map((item) =>
          item._id === itemId ? { ...item, status: nextStatus } : item
        )
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to change item status.";
      toast.error(msg);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      await api.delete(`/admin/products/${itemId}`);
      toast.success("Menu item deleted.");
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to delete menu item.";
      toast.error(msg);
    }
  };

  return (
    <DashboardShell allowedRole="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Manage Menu Items
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Review pending submissions, approve or reject items, change published status, or delete items.
          </p>
        </div>

        <Card className="border-[#F2E4D5] dark:border-[#33211E]">
          <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#6B5752] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search by item name, category, or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="inactive">Inactive</option>
            </select>
          </CardContent>
        </Card>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <Card className="p-10 text-center border-[#F2E4D5] dark:border-[#33211E]">
            <p className="font-semibold">No menu items found.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => {
              const vendorObj =
                typeof item.vendorId === "object" && item.vendorId !== null
                  ? (item.vendorId as User)
                  : null;

              return (
                <Card
                  key={item._id}
                  className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
                >
                  <CardContent className="p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={
                          item.images?.[0] ||
                          "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80"
                        }
                        alt={item.itemName}
                        className="h-16 w-20 rounded-lg object-cover shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{item.itemName}</h3>
                          <Badge className="capitalize">{item.status}</Badge>
                          <span className="text-sm font-bold text-[#D92B2B]">
                            ৳{item.price}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                          {item.category} • {item.location} • Vendor:{" "}
                          {vendorObj?.businessName || vendorObj?.name || "Vendor"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(item._id, "approved")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(item._id, "rejected")}
                        className="gap-1"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleStatusChange(item._id, "inactive")}
                      >
                        Inactive
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteItem(item._id)}
                        className="gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </Button>
                    </div>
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