"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { MenuItem, User } from "@/types";
import { Heart, MapPin, Star, ArrowRight } from "lucide-react";

interface MenuItemCardProps {
  item: MenuItem;
}

const SAFE_PIZZA_FALLBACK =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80";

export default function MenuItemCard({ item }: MenuItemCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const vendorObj =
    typeof item.vendorId === "object" && item.vendorId !== null
      ? (item.vendorId as User)
      : null;

  const vendorDisplayName =
    vendorObj?.businessName || vendorObj?.name || "Bottega Pizzeria";
  const vendorInitial = vendorDisplayName.trim().charAt(0).toUpperCase() || "P";

  const initialImage =
    item.images && item.images.length > 0 && item.images[0]
      ? item.images[0]
      : SAFE_PIZZA_FALLBACK;

  const [imgSrc, setImgSrc] = React.useState<string>(initialImage);

  React.useEffect(() => {
    setImgSrc(initialImage);
  }, [initialImage]);

  const ratingValue =
    typeof item.averageRating === "number" && item.averageRating > 0
      ? item.averageRating.toFixed(1)
      : item.reviews && item.reviews.length > 0
        ? (
            item.reviews.reduce((sum, r) => sum + r.rating, 0) /
            item.reviews.length
          ).toFixed(1)
        : "4.8";

  const wishlisted = isWishlisted(item._id);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      router.push("/sign-up");
      return;
    }
    toggleWishlist(item);
  };

  const handleViewDetails = () => {
    if (!user) {
      router.push("/sign-up");
      return;
    }
    router.push(`/menu/${item._id}`);
  };

  return (
    <div className="group h-full flex flex-col justify-between overflow-hidden rounded-2xl border-0 bg-white dark:bg-[#1F1412] shadow-[0_6px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.11)] transition-all duration-300">
      <div>
        {/* Image Box with Category Overlay & Heart */}
        <div className="relative h-52 w-full overflow-hidden bg-[#F5F2EE] dark:bg-[#140D0C]">
          <img
            src={imgSrc}
            alt={item.itemName}
            onError={() => setImgSrc(SAFE_PIZZA_FALLBACK)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />

          <span className="absolute bottom-3 left-3 rounded-full bg-white/95 dark:bg-[#1F1412]/95 px-3 py-1 text-xs font-medium text-[#1F1412] dark:text-[#FFFBF5] shadow-sm">
            {item.category}
          </span>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label="Toggle favorite"
            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/95 dark:bg-[#140D0C]/95 flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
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

        {/* Name, Price, Company Name, Location & Rating */}
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-bold text-lg leading-snug text-[#1F1412] dark:text-[#FFFBF5] line-clamp-1">
              {item.itemName}
            </h3>
            <span className="font-bold text-base text-[#1F1412] dark:text-[#FFFBF5] shrink-0">
              ৳{item.price}
            </span>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="h-7 w-7 rounded-full bg-[#F3EFEA] dark:bg-[#2C1D1A] text-[#5C4D48] dark:text-[#D6C4BE] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                {vendorInitial}
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#1F1412]/85 dark:text-[#FFFBF5]/90 truncate">
                  {vendorDisplayName}
                </p>
                <p className="text-xs text-[#8C7A74] dark:text-[#B5A39D] flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 shrink-0 text-[#9C8B85]" />
                  <span className="truncate">{item.location}</span>
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1 text-xs font-medium text-[#7A6A64] dark:text-[#C7B2AC] shrink-0">
              <Star className="h-3.5 w-3.5 fill-[#A3938D] text-[#A3938D]" />
              <span>{ratingValue}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom View Details Action */}
      <div className="px-4 pb-3.5 pt-2.5 border-t border-[#F4EFEA] dark:border-[#2E1E1B]">
        <button
          type="button"
          onClick={handleViewDetails}
          className="w-full flex items-center justify-between text-xs font-medium text-[#7A6A64] dark:text-[#C7B2AC] hover:text-[#D92B2B] dark:hover:text-[#EF4444] transition-colors cursor-pointer"
        >
          <span>View details</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}