"use client";

import React from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useWishlist } from "@/context/WishlistContext";
import MenuItemCard from "@/components/menu/MenuItemCard";
import { Card } from "@/components/ui/card";

export default function CustomerWishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <DashboardShell allowedRole="customer">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            My Favorites ({wishlist.length})
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Quickly access pizzas you saved for later.
          </p>
        </div>

        {wishlist.length === 0 ? (
          <Card className="p-10 text-center border-[#F2E4D5] dark:border-[#33211E]">
            <p className="font-semibold">Your favorites list is empty.</p>
            <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC] mt-1">
              Click the heart icon on any pizza card to save it here.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((item) => (
              <MenuItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}