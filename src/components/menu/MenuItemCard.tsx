"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { MenuItem, User } from "@/types";
import { Heart, MapPin, Star, ArrowRight } from "lucide-react";

interface MenuItemCardProps {
  item: MenuItem;
  elevated?: boolean;
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1548365328-8c6db3220e4c?auto=format&fit=crop&w=1000&q=80",
];

function getFallbackImage(seed: string): string {
  const sum = seed.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return FALLBACK_IMAGES[sum % FALLBACK_IMAGES.length];
}

export default function MenuItemCard({
  item,
  elevated = true,
}: MenuItemCardProps) {
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const router = useRouter();

  const isLoggedIn = Boolean(
    user && (user.email || user._id || (user as { id?: string }).id)
  );

  const vendorObj =
    typeof item.vendorId === "object" && item.vendorId !== null
      ? (item.vendorId as User)
      : null;

  const vendorDisplayName =
    vendorObj?.businessName || vendorObj?.name || "Bottega Pizzeria";
  const vendorInitial = vendorDisplayName.charAt(0).toUpperCase() || "B";

  const itemId = String(item._id || "");
  const fallbackImg = getFallbackImage(itemId || item.itemName || "pizza");
  const initialImage =
    item.images && item.images.length > 0 && item.images[0]
      ? item.images[0]
      : fallbackImg;

  const [imgSrc, setImgSrc] = React.useState<string>(initialImage);

  React.useEffect(() => {
    setImgSrc(initialImage);
  }, [initialImage]);

  const wishlisted = isWishlisted(itemId);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      router.push("/sign-up");
      return;
    }
    toggleWishlist(item);
  };

  const handleViewDetails = () => {
    if (!isLoggedIn) {
      router.push("/sign-up");
      return;
    }
    router.push(`/menu/${itemId}`);
  };

  return (
    <article
      className={`group h-full flex flex-col justify-between rounded-2xl transition ${
        elevated
          ? "bg-white dark:bg-[#1F1412] p-3.5 shadow-[0_14px_34px_rgba(31,20,18,0.14)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
          : "bg-white dark:bg-[#1F1412] p-3.5"
      }`}
    >
      <div className="space-y-3">
        {/* Fixed-Height Uniform Image Box */}
        <div
          onClick={handleViewDetails}
          className="relative h-48 w-full shrink-0 overflow-hidden rounded-2xl bg-[#F3ECE7] dark:bg-[#241816] cursor-pointer shadow-[0_8px_22px_rgba(31,20,18,0.08)]"
        >
          <img
            src={imgSrc}
            alt={item.itemName}
            onError={() => setImgSrc(fallbackImg)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {/* Category Pill (Bottom-Left) */}
          {item.category && (
            <span className="absolute bottom-3 left-3 max-w-[75%] truncate rounded-full bg-white/95 dark:bg-[#140D0C]/90 px-3 py-1 text-[11px] font-medium text-[#1F1412] dark:text-[#FFFBF5] shadow-sm">
              {item.category}
            </span>
          )}

          {/* Favorite Button (Top-Right) */}
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label="Toggle favorite"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 dark:bg-[#140D0C]/90 text-[#1F1412] dark:text-[#FFFBF5] shadow-sm hover:scale-105 transition"
          >
            <Heart
              className={`h-4 w-4 ${
                wishlisted
                  ? "fill-[#D92B2B] text-[#D92B2B]"
                  : "text-[#6B5752] dark:text-[#C7B2AC]"
              }`}
            />
          </button>
        </div>

        {/* Title & Price */}
        <div className="flex items-center justify-between gap-3 pt-0.5 px-0.5">
          <h3
            onClick={handleViewDetails}
            className="text-lg font-bold tracking-tight text-[#1F1412] dark:text-[#FFFBF5] line-clamp-1 cursor-pointer hover:text-[#D92B2B] transition"
          >
            {item.itemName}
          </h3>
          <span className="text-base font-bold text-[#1F1412] dark:text-[#FFFBF5] shrink-0">
            ৳{item.price}
          </span>
        </div>

        {/* Vendor, Location & Rating */}
        <div className="flex items-end justify-between gap-2 text-xs text-[#6B5752] dark:text-[#C7B2AC] px-0.5 min-h-[44px]">
          <div className="space-y-1.5 min-w-0">
            <p className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EFE7E2] dark:bg-[#2A1B18] text-[10px] font-semibold text-[#1F1412] dark:text-[#FFFBF5] shrink-0">
                {vendorInitial}
              </span>
              <span className="line-clamp-1 font-medium text-[#3D312E] dark:text-[#E5D5CF]">
                {vendorDisplayName}
              </span>
            </p>
            <p className="flex items-center gap-2 pl-0.5 min-h-[18px]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B7A75]" />
              <span className="line-clamp-1">
                {item.location || "Chattogram"}
              </span>
            </p>
          </div>

          {typeof item.averageRating === "number" && item.averageRating > 0 && (
            <span className="inline-flex items-center gap-1 text-[#1F1412] dark:text-[#FFFBF5] font-semibold shrink-0">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{item.averageRating.toFixed(1)}</span>
            </span>
          )}
        </div>
      </div>

      {/* Aligned Red View Details Button */}
      <div className="pt-4 mt-auto">
        <button
          type="button"
          onClick={handleViewDetails}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92B2B] hover:bg-[#B91C1C] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(217,43,43,0.28)] active:scale-[0.99] transition"
        >
          <span>View details</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}