"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { MenuItem, User } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Sparkles, Heart, Star } from "lucide-react";

interface MenuItemCardProps {
  item: MenuItem;
}

const SAFE_PIZZA_FALLBACK =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80";

export default function MenuItemCard({ item }: MenuItemCardProps) {
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const router = useRouter();

  const vendorObj =
    typeof item.vendorId === "object" && item.vendorId !== null
      ? (item.vendorId as User)
      : null;

  const isPremiumVendor = vendorObj?.subscriptionPlan === "premium";
  const vendorDisplayName =
    vendorObj?.businessName || vendorObj?.name || "Local Pizzeria";

  const initialImage =
    item.images && item.images.length > 0 && item.images[0]
      ? item.images[0]
      : SAFE_PIZZA_FALLBACK;

  const [imgSrc, setImgSrc] = React.useState<string>(initialImage);

  React.useEffect(() => {
    setImgSrc(initialImage);
  }, [initialImage]);

  const wishlisted = isWishlisted(item._id);

  const handleToggleFavorite = () => {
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
    <Card className="h-full flex flex-col justify-between overflow-hidden rounded-2xl border-0 bg-white dark:bg-[#1F1412] shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.11)] transition-all duration-300">
      <div>
        {/* Uniform Image Box */}
        <div className="relative h-52 w-full overflow-hidden bg-[#FFFBF5] dark:bg-[#140D0C]">
          <img
            src={imgSrc}
            alt={item.itemName}
            onError={() => setImgSrc(SAFE_PIZZA_FALLBACK)}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label="Toggle favorite"
            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/95 dark:bg-[#140D0C]/90 flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
          >
            <Heart
              className={`h-4 w-4 ${
                wishlisted
                  ? "fill-[#D92B2B] text-[#D92B2B]"
                  : "text-[#6B5752] dark:text-[#C7B2AC]"
              }`}
            />
          </button>

          {isPremiumVendor && (
            <Badge className="absolute top-3 left-3 bg-[#F97316] hover:bg-[#EA580C] text-white gap-1 border-0 shadow-sm">
              <Sparkles className="h-3 w-3" />
              Premium
            </Badge>
          )}
        </div>

        {/* Card Content */}
        <CardContent className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Badge
              variant="secondary"
              className="rounded-full bg-[#FFF7ED] dark:bg-[#2A1B18] text-[#D92B2B] dark:text-[#EF4444] border-0 text-xs font-medium px-3 py-0.5"
            >
              {item.category}
            </Badge>
            <span className="text-base font-bold text-[#1F1412] dark:text-[#FFFBF5]">
              ৳{item.price}
            </span>
          </div>

          <h3 className="font-bold text-lg line-clamp-1 text-[#1F1412] dark:text-[#FFFBF5]">
            {item.itemName}
          </h3>

          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC] line-clamp-2 min-h-10">
            {item.description}
          </p>

          <div className="pt-1 flex items-center justify-between text-xs text-[#6B5752] dark:text-[#C7B2AC] gap-2">
            <span className="truncate font-medium text-[#1F1412] dark:text-[#FFFBF5]">
              {vendorDisplayName}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
              {item.location}
            </span>
          </div>

          {typeof item.averageRating === "number" && item.averageRating > 0 && (
            <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span>{item.averageRating.toFixed(1)}</span>
              <span>({item.reviews?.length || 0} reviews)</span>
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="p-4 pt-0">
        <Button
          onClick={handleViewDetails}
          className="w-full rounded-xl bg-[#D92B2B] hover:bg-[#B91C1C] text-white font-semibold shadow-sm"
        >
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}