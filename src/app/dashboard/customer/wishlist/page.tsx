"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import api from "@/lib/api";
import { MenuItem } from "@/types";
import MenuItemCard from "@/components/menu/MenuItemCard";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";

const VALID_CATEGORIES: MenuItem["category"][] = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

function normalizeCategory(value: unknown): MenuItem["category"] {
  if (
    typeof value === "string" &&
    VALID_CATEGORIES.includes(value as MenuItem["category"])
  ) {
    return value as MenuItem["category"];
  }
  return "Classic Pizzas";
}

const SAMPLE_WISHLIST_FALLBACK: Record<string, Partial<MenuItem>> = {
  "sample-1": {
    _id: "sample-1",
    itemName: "The Margherita",
    category: "Classic Pizzas",
    price: 16,
    location: "Brooklyn, NY",
    description: "Classic wood-fired Margherita pizza.",
    images: [],
    status: "approved",
    averageRating: 4.5,
    vendorId: "demo-vendor",
    createdAt: "",
  },
  "sample-2": {
    _id: "sample-2",
    itemName: "NEW pizza",
    category: "Vegetarian Pizzas",
    price: 400,
    location: "Brooklyn, NY",
    description: "Fresh vegetarian pizza.",
    images: [],
    status: "approved",
    averageRating: 4.9,
    vendorId: "demo-vendor",
    createdAt: "",
  },
};

export default function CustomerWishlistPage() {
  const wishlistCtx = useWishlist() as {
    wishlist?: unknown[];
  };

  const rawList = Array.isArray(wishlistCtx?.wishlist) ? wishlistCtx.wishlist : [];
  const [items, setItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (rawList.length === 0) {
        if (active) setItems([]);
        return;
      }

      const resolved = await Promise.all(
        rawList.map(async (entry) => {
          const obj: Record<string, unknown> =
            typeof entry === "string"
              ? { _id: entry, id: entry }
              : (entry as Record<string, unknown>) || {};
          const id = String(obj._id || obj.id || "");
          const fallback = SAMPLE_WISHLIST_FALLBACK[id] || {};

          let fetched: Partial<MenuItem> = {};
          if (id && !id.startsWith("sample-")) {
            try {
              const res = await api.get(`/products/${id}`);
              const data = res.data?.product || res.data?.item || res.data;
              if (data && typeof data === "object") {
                fetched = data as Partial<MenuItem>;
              }
            } catch {
              // ignore network errors and fallback below
            }
          }

          const merged: MenuItem = {
            _id: id || String(fetched._id || obj._id || ""),
            itemName: String(
              fetched.itemName ||
                obj.itemName ||
                obj.name ||
                fallback.itemName ||
                "Pizza Item"
            ),
            category: normalizeCategory(
              fetched.category ?? obj.category ?? fallback.category
            ),
            price: Number(fetched.price ?? obj.price ?? fallback.price ?? 0),
            location: String(
              fetched.location || obj.location || fallback.location || ""
            ),
            description: String(
              fetched.description ||
                obj.description ||
                fallback.description ||
                ""
            ),
            images: Array.isArray(fetched.images)
              ? fetched.images
              : Array.isArray(obj.images)
              ? (obj.images as string[])
              : obj.image
              ? [String(obj.image)]
              : fallback.images || [],
            status: (fetched.status ||
              obj.status ||
              fallback.status ||
              "approved") as MenuItem["status"],
            averageRating: Number(
              fetched.averageRating ??
                obj.averageRating ??
                fallback.averageRating ??
                0
            ),
            vendorId: (fetched.vendorId ??
              obj.vendorId ??
              fallback.vendorId ??
              "") as MenuItem["vendorId"],
            createdAt: String(
              fetched.createdAt || obj.createdAt || fallback.createdAt || ""
            ),
          };

          return merged;
        })
      );

      if (active) setItems(resolved);
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [rawList]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF7F5] dark:bg-[#140D0C] text-[#1F1412] dark:text-[#FFFBF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Heart className="h-6 w-6 text-[#D92B2B] fill-[#D92B2B]" />
            <span>Favorites ({items.length})</span>
          </h1>
          <Link href="/menu">
            <Button variant="outline">Browse Menu</Button>
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="text-base font-semibold">No favorite items yet.</p>
            <Link href="/menu">
              <Button className="bg-[#D92B2B] hover:bg-[#B91C1C] text-white">
                Browse Menu
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {items.map((item, idx) => (
              <MenuItemCard key={item._id || idx} item={item} elevated />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}