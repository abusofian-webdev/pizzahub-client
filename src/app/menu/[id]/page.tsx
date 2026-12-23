"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { MenuItem } from "@/types";
import DemoCheckoutModal from "@/components/DemoCheckoutModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, MapPin, Store } from "lucide-react";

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

type DetailsItem = Partial<MenuItem> & {
  _id: string;
  name?: string;
  image?: string;
  vendorName?: string;
};

const FALLBACK_ITEMS: Record<string, DetailsItem> = {
  "sample-1": {
    _id: "sample-1",
    name: "Margherita Classic",
    itemName: "Margherita Classic",
    category: "Vegetarian Pizzas",
    price: 18,
    location: "Brooklyn, NY",
    vendorName: "Bottega Pizzeria",
    description:
      "San Marzano tomato sauce, fresh mozzarella, basil, and olive oil.",
    image: FALLBACK_IMAGES[0],
    images: [FALLBACK_IMAGES[0]],
    status: "approved",
    vendorId: "demo-vendor",
    createdAt: "",
  },
  "sample-2": {
    _id: "sample-2",
    name: "NEW pizza",
    itemName: "NEW pizza",
    category: "Vegetarian Pizzas",
    price: 400,
    location: "Brooklyn, NY",
    vendorName: "Bottega Pizzeria",
    description: "Wood-fired artisan pizza loaded with fresh toppings.",
    image: FALLBACK_IMAGES[1],
    images: [FALLBACK_IMAGES[1]],
    status: "approved",
    vendorId: "demo-vendor",
    createdAt: "",
  },
  "sample-3": {
    _id: "sample-3",
    name: "Margherita Classic",
    itemName: "Margherita Classic",
    category: "Vegetarian Pizzas",
    price: 18,
    location: "Brooklyn, NY",
    vendorName: "Bottega Pizzeria",
    description:
      "San Marzano tomato sauce, fresh mozzarella, basil, and olive oil.",
    image: FALLBACK_IMAGES[2],
    images: [FALLBACK_IMAGES[2]],
    status: "approved",
    vendorId: "demo-vendor",
    createdAt: "",
  },
};

function resolveItemImage(data?: DetailsItem | null, id?: string): string {
  if (data?.images && Array.isArray(data.images) && data.images[0]) {
    return data.images[0];
  }
  if (data?.image) {
    return data.image;
  }
  if (id && FALLBACK_ITEMS[id]?.image) {
    return FALLBACK_ITEMS[id].image!;
  }
  return getFallbackImage(id || data?.itemName || "pizza");
}

export default function MenuItemDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const id = params?.id || "";

  const [item, setItem] = useState<DetailsItem | null>(null);
  const [imgSrc, setImgSrc] = useState<string>(FALLBACK_IMAGES[0]);
  const [loading, setLoading] = useState(true);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Redirect signed-out users to /sign-up
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/sign-up");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;
    async function loadItem() {
      if (!id) return;
      setLoading(true);

      if (FALLBACK_ITEMS[id]) {
        const sample = FALLBACK_ITEMS[id];
        if (active) {
          setItem(sample);
          setImgSrc(resolveItemImage(sample, id));
          setLoading(false);
        }
        return;
      }

      try {
        const res = await api.get(`/products/${id}`);
        const data: DetailsItem | undefined =
          res.data?.product || res.data?.item || res.data;
        if (active) {
          const resolvedItem: DetailsItem =
            data && (data._id || data.itemName || data.name)
              ? { ...data, _id: data._id || id }
              : { ...FALLBACK_ITEMS["sample-1"], _id: id };
          setItem(resolvedItem);
          setImgSrc(resolveItemImage(resolvedItem, id));
        }
      } catch {
        if (active) {
          const fallback: DetailsItem = {
            ...FALLBACK_ITEMS["sample-1"],
            _id: id,
            image: getFallbackImage(id),
            images: [getFallbackImage(id)],
          };
          setItem(fallback);
          setImgSrc(resolveItemImage(fallback, id));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadItem();
    return () => {
      active = false;
    };
  }, [id, user, authLoading]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.replace("/sign-up");
      return;
    }
    setCheckoutOpen(true);
  };

  if (authLoading || !user || loading) {
    return <div className="max-w-5xl mx-auto p-8">Loading item details...</div>;
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto p-8 space-y-4">
        <h1 className="text-2xl font-bold">Item Unavailable</h1>
        <Button onClick={() => router.push("/menu")}>Back to Menu</Button>
      </div>
    );
  }

  const displayName = item.itemName || item.name || "Pizza Item";
  const priceNum = Number(item.price) || 0;
  const fallbackImg = getFallbackImage(id || displayName);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button
        type="button"
        onClick={() => router.push("/menu")}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6B5752] hover:text-[#D92B2B]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Menu</span>
      </button>

      {/* Borderless Elevated Details Layout */}
      <div className="rounded-3xl bg-white dark:bg-[#1F1412] p-5 sm:p-8 shadow-[0_16px_45px_rgba(31,20,18,0.12)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.45)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-[#F5EDE8] dark:bg-[#241816] aspect-4/3 w-full shadow-[0_10px_28px_rgba(31,20,18,0.1)]">
          <img
            src={imgSrc}
            alt={displayName}
            onError={() => setImgSrc(fallbackImg)}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs uppercase tracking-wider text-[#D92B2B] font-semibold">
            {item.category || "Pizza"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{displayName}</h1>

          <div className="space-y-1.5 text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            {item.location && (
              <p className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                <span>{item.location}</span>
              </p>
            )}
            {item.vendorName && (
              <p className="flex items-center gap-1.5">
                <Store className="h-4 w-4" />
                <span>{item.vendorName}</span>
              </p>
            )}
          </div>

          <p className="text-2xl font-bold text-[#1F1412] dark:text-white">
            ${priceNum.toFixed(2)}
          </p>

          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            {item.description}
          </p>

          <form onSubmit={handlePlaceOrder} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="deliveryDate">Delivery date</Label>
              <Input
                id="deliveryDate"
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deliveryAddress">Delivery address</Label>
              <Input
                id="deliveryAddress"
                placeholder="Street, apartment, city"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="instructions">
                Special instructions (optional)
              </Label>
              <Input
                id="instructions"
                placeholder="Extra crispy, please..."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#D92B2B] hover:bg-[#B91C1C] text-white py-5 text-base font-semibold shadow-[0_10px_24px_rgba(217,43,43,0.28)]"
            >
              Place order · ${priceNum.toFixed(2)} →
            </Button>
          </form>
        </div>
      </div>

      <DemoCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        itemName={displayName}
        vendorName={item.vendorName || "PizzaHub Kitchen"}
        deliveryDate={deliveryDate}
        deliveryAddress={deliveryAddress}
        amount={priceNum}
      />
    </div>
  );
}