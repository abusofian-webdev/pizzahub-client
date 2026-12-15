"use client";

import React, { useEffect, useState, useCallback } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { MenuItem, ItemStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Trash2, Edit, Power } from "lucide-react";
import { toast } from "sonner";

export default function VendorMyMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editName, setEditName] = useState<string>("");
  const [editPrice, setEditPrice] = useState<string>("");
  const [editLocation, setEditLocation] = useState<string>("");
  const [editDescription, setEditDescription] = useState<string>("");
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  const loadMyItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/products/my-items");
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
    loadMyItems();
  }, [loadMyItems]);

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setEditName(item.itemName);
    setEditPrice(String(item.price));
    setEditLocation(item.location);
    setEditDescription(item.description);
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    try {
      setSavingEdit(true);
      await api.patch(`/products/${editingItem._id}`, {
        itemName: editName.trim(),
        price: Number(editPrice),
        location: editLocation.trim(),
        description: editDescription.trim(),
      });
      toast.success("Menu item updated!");
      setEditingItem(null);
      await loadMyItems();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to update item.";
      toast.error(msg);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    const nextStatus: ItemStatus =
      item.status === "approved" ? "inactive" : "approved";
    try {
      await api.patch(`/products/${item._id}/availability`, {
        status: nextStatus,
      });
      toast.success(`Item marked as ${nextStatus}.`);
      await loadMyItems();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not update availability.";
      toast.error(msg);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      toast.success("Menu item deleted.");
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to delete item.";
      toast.error(msg);
    }
  };

  return (
    <DashboardShell allowedRole="vendor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            My Menu Items
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Manage your items, edit details, toggle availability, or delete items.
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <Card className="p-10 text-center border-[#F2E4D5] dark:border-[#33211E]">
            <p className="font-semibold">No menu items found.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card
                key={item._id}
                className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
              >
                <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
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
                        {item.category} • {item.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(item)}
                      className="gap-1"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>

                    {(item.status === "approved" || item.status === "inactive") && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleAvailability(item)}
                        className="gap-1"
                      >
                        <Power className="h-3.5 w-3.5" />
                        <span>
                          {item.status === "approved" ? "Set Inactive" : "Activate"}
                        </span>
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(item._id)}
                      className="gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={Boolean(editingItem)} onOpenChange={(o) => !o && setEditingItem(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Menu Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Item Name"
              />
              <Input
                type="number"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                placeholder="Price"
              />
              <Input
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="Location"
              />
              <Input
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Description"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingItem(null)}>
                Cancel
              </Button>
              <Button
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="bg-[#D92B2B] text-white"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardShell>
  );
}