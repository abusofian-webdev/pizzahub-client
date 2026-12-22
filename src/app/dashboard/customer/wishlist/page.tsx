"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, MapPin, Store, Trash2, ArrowRight } from "lucide-react";

interface WishlistItem {
  _id?: string;
  id?: string;
  name?: string;
  category?: string;
  price?: number | string;
  location?: string;
  vendorName?: string;
  image?: string;
}

const SAMPLE_WISHLIST_FALLBACK: Record<string, WishlistItem> = {
  "sample-1": {
    _id: "sample-1",
    name: "Margherita Classic",
    category: "Vegetarian Pizzas",
    price: 18,
    location: "Brooklyn, NY",
    vendorName: "Bottega Pizzeria",
    image: "",
  },
  "sample-2": {
    _id: "sample-2",
    name: "NEW pizza",
    category: "Vegetarian Pizzas",
    price: 400,
    location: "Brooklyn, NY",
    vendorName: "Bottega Pizzeria",
    image: "",
  },
};

export default function CustomerWishlistPage() {
  const wishlistCtx = useWishlist() as {
    wishlist?: WishlistItem[];
    removeFromWishlist?: (id: string) => void;
    toggleWishlist?: (item: WishlistItem) => void;
  };

  const rawList = Array.isArray(wishlistCtx?.wishlist) ? wishlistCtx.wishlist : [];
  const [hydratedList, setHydratedList] = useState<WishlistItem[]>(rawList);

  useEffect(() => {
    let active = true;

    async function hydrateItems() {
      if (rawList.length === 0) {
        if (active) setHydratedList([]);
        return;
      }

      const resolved = await Promise.all(
        rawList.map(async (entry: any) => {
          const itemObj =
            typeof entry === "string" ? { _id: entry, id: entry } : entry || {};
          const itemId = String(itemObj._id || itemObj.id || "");

          if (itemObj.name && itemObj.price !== undefined) {
            return { ...itemObj, _id: itemId || itemObj._id };
          }

          if (itemId.startsWith("sample-") && SAMPLE_WISHLIST_FALLBACK[itemId]) {
            return { ...SAMPLE_WISHLIST_FALLBACK[itemId], ...itemObj };
          }

          if (itemId) {
            try {
              const res = await api.get(`/products/${itemId}`);
              const fetched = res.data?.product || res.data?.item || res.data;
              if (fetched && (fetched.name || fetched._id)) {
                return { ...fetched, ...itemObj, name: fetched.name || itemObj.name };
              }
            } catch {
              // fallback below
            }
          }

          return {
            ...itemObj,
            _id: itemId,
            name: itemObj.name || "Pizza Item",
            category: itemObj.category || "Menu Item",
          };
        })
      );

      if (active) {
        setHydratedList(resolved);
      }
    }

    hydrateItems();
    return () => {
      active = false;
    };
  }, [rawList]);

  const handleRemove = (item: WishlistItem) => {
    const id = String(item._id || item.id || "");
    if (typeof wishlistCtx?.removeFromWishlist === "function") {
      wishlistCtx.removeFromWishlist(id);
    } else if (typeof wishlistCtx?.toggleWishlist === "function") {
      wishlistCtx.toggleWishlist(item);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FFFBF5] dark:bg-[#140D0C] text-[#1F1412] dark:text-[#FFFBF5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
              <Heart className="h-6 w-6 text-[#D92B2B] fill-[#D92B2B]" />
              <span>Favorites ({hydratedList.length})</span>
            </h1>
            <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
              Your saved pizzas and quick order shortcuts.
            </p>
          </div>
          <Link href="/menu">
            <Button variant="outline" className="border-[#F2E4D5] dark:border-[#33211E]">
              Browse Menu
            </Button>
          </Link>
        </div>

        {hydratedList.length === 0 ? (
          <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
            <CardContent className="py-14 text-center space-y-3">
              <p className="text-base font-semibold">No favorite items yet.</p>
              <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                Tap the heart icon on any pizza in the menu to save it here.
              </p>
              <Link href="/menu" className="inline-block pt-2">
                <Button className="bg-[#D92B2B] hover:bg-[#B91C1C] text-white">
                  Browse Menu
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {hydratedList.map((item, idx) => {
              const id = String(item._id || item.id || idx);
              const priceNum = Number(item.price) || 0;

              return (
                <Card
                  key={id}
                  className="overflow-hidden border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412] flex flex-col"
                >
                  <div className="h-44 w-full bg-[#FFF5EB] dark:bg-[#2A1B18] overflow-hidden flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name || "Pizza"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                        No image available
                      </span>
                    )}
                  </div>

                  <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] uppercase tracking-wider font-semibold text-[#D92B2B] dark:text-[#EF4444]">
                            {item.category || "Pizza"}
                          </p>
                          <h2 className="text-lg font-bold leading-snug">
                            {item.name || "Pizza Item"}
                          </h2>
                        </div>
                        <p className="text-lg font-bold shrink-0">
                          ${priceNum.toFixed(2)}
                        </p>
                      </div>

                      <div className="space-y-1 text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                        {item.location && (
                          <p className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>{item.location}</span>
                          </p>
                        )}
                        {item.vendorName && (
                          <p className="flex items-center gap-1.5">
                            <Store className="h-3.5 w-3.5" />
                            <span>{item.vendorName}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <Link href={`/menu/${id}`} className="flex-1">
                        <Button className="w-full bg-[#D92B2B] hover:bg-[#B91C1C] text-white gap-1.5">
                          <span>View Details</span>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Remove from favorites"
                        onClick={() => handleRemove(item)}
                        className="border-[#F2E4D5] dark:border-[#33211E] text-[#D92B2B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}