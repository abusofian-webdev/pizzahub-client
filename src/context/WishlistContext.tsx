"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MenuItem } from "@/types";
import { toast } from "sonner";

interface WishlistContextType {
  wishlist: MenuItem[];
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (item: MenuItem) => void;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlist: [],
  isWishlisted: () => false,
  toggleWishlist: () => {},
});

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<MenuItem[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pizzahub_wishlist");
      if (saved) {
        setWishlist(JSON.parse(saved));
      }
    } catch {
      setWishlist([]);
    }
  }, []);

  const toggleWishlist = (item: MenuItem) => {
    setWishlist((prev) => {
      const exists = prev.some((i) => i._id === item._id);
      const updated = exists
        ? prev.filter((i) => i._id !== item._id)
        : [...prev, item];

      try {
        localStorage.setItem("pizzahub_wishlist", JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }

      toast.success(
        exists
          ? `${item.itemName} removed from favorites`
          : `${item.itemName} added to favorites`
      );
      return updated;
    });
  };

  const isWishlisted = (id: string) => wishlist.some((i) => i._id === id);

  return (
    <WishlistContext.Provider value={{ wishlist, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);