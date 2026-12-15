"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import api, { uploadImageToImgBB } from "@/lib/api";
import { MenuItem } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

export default function AddMenuItemPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [itemName, setItemName] = useState<string>("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [description, setDescription] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [activeItemsCount, setActiveItemsCount] = useState<number>(0);

  useEffect(() => {
    async function checkActiveCount() {
      try {
        const res = await api.get("/products/my-items");
        const list: MenuItem[] = Array.isArray(res.data)
          ? res.data
          : res.data?.items || res.data?.products || [];
        const activeCount = list.filter((i) => i.status === "approved").length;
        setActiveItemsCount(activeCount);
      } catch {
        setActiveItemsCount(0);
      }
    }
    checkActiveCount();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const plan = user?.subscriptionPlan || "free";
    if (plan === "free" && activeItemsCount >= 3) {
      toast.error(
        "Free plan allows up to 3 active items. Upgrade to Premium for unlimited items!"
      );
      return;
    }

    if (!imageFile) {
      toast.error("Please select a menu item image file to upload.");
      return;
    }

    const numericPrice = Number(price);
    if (!itemName.trim() || !description.trim() || !location.trim() || isNaN(numericPrice) || numericPrice <= 0) {
      toast.error("Please fill all required fields with valid values.");
      return;
    }

    try {
      setSubmitting(true);
      const uploadedUrl = await uploadImageToImgBB(imageFile);

      await api.post("/products", {
        itemName: itemName.trim(),
        category,
        description: description.trim(),
        price: numericPrice,
        location: location.trim(),
        images: [uploadedUrl],
        status: "pending",
      });

      toast.success("Menu item submitted! Waiting for admin approval.");
      router.push("/dashboard/vendor/menu");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } }; message?: string })
          ?.response?.data?.message ||
        (err as Error)?.message ||
        "Failed to add menu item.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell allowedRole="vendor">
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Add Menu Item
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            New items start as <strong>Pending</strong> until reviewed and approved by an admin.
          </p>
        </div>

        <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
          <CardHeader>
            <CardTitle className="text-lg">Pizza / Item Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="itemName">Item Name *</Label>
                <Input
                  id="itemName"
                  placeholder="e.g., Fiery Peri-Peri Chicken Pizza"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="category">Category *</Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="price">Price (BDT) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="e.g., 650"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location">Location (Area / City) *</Label>
                <Input
                  id="location"
                  placeholder="e.g., Dhanmondi, Dhaka"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe crust, toppings, cheese, and size..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="imageFile">Item Image (File upload via ImgBB) *</Label>
                <Input
                  id="imageFile"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#D92B2B] hover:bg-[#B91C1C] text-white font-semibold"
              >
                {submitting ? "Uploading & Submitting..." : "Submit Menu Item"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}