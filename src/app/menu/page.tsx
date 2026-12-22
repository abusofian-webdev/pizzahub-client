"use client";

import React, { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import { MenuItem } from "@/types";
import MenuItemCard from "@/components/menu/MenuItemCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, RotateCcw } from "lucide-react";

type ExtendedMenuItem = MenuItem & {
  name?: string;
  vendorName?: string;
};

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1548365328-8c6db3220e4c?auto=format&fit=crop&w=1000&q=80",
];

const DEFAULT_MENU_ITEMS: ExtendedMenuItem[] = [
  {
    _id: "sample-1",
    itemName: "The Margherita",
    name: "The Margherita",
    category: "Classic Pizzas",
    price: 480,
    location: "Agrabad, Chattogram",
    description: "Classic wood-fired Margherita with fresh basil and mozzarella.",
    images: [FALLBACK_IMAGES[0]],
    status: "approved",
    averageRating: 4.9,
    vendorId: { _id: "v1", name: "Napoli Hearth", businessName: "Napoli Hearth" } as unknown as MenuItem["vendorId"],
    createdAt: "",
  },
  {
    _id: "sample-2",
    itemName: "NEW pizza",
    name: "NEW pizza",
    category: "Vegetarian Pizzas",
    price: 400,
    location: "Brooklyn, NY",
    description: "Fresh vegetarian pizza with bell peppers, olives, and herbs.",
    images: [FALLBACK_IMAGES[1]],
    status: "approved",
    averageRating: 4.9,
    vendorId: { _id: "v2", name: "Bottega Pizzeria", businessName: "Bottega Pizzeria" } as unknown as MenuItem["vendorId"],
    createdAt: "",
  },
  {
    _id: "sample-3",
    itemName: "Garden Veggie Supreme",
    name: "Garden Veggie Supreme",
    category: "Vegetarian Pizzas",
    price: 520,
    location: "Gulshan, Dhaka",
    description: "Loaded with roasted mushrooms, sweet corn, spinach, olives, and cheese.",
    images: [FALLBACK_IMAGES[2]],
    status: "approved",
    averageRating: 4.8,
    vendorId: { _id: "v3", name: "OvenCraft Kitchen", businessName: "OvenCraft Kitchen" } as unknown as MenuItem["vendorId"],
    createdAt: "",
  },
];

function normalizeText(value: unknown): string {
  return String(value ?? "").toLowerCase().trim();
}

export default function MenuPage() {
  const [items, setItems] = useState<ExtendedMenuItem[]>(DEFAULT_MENU_ITEMS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    let active = true;

    async function fetchMenu() {
      setLoading(true);
      try {
        const res = await api.get("/products");
        const list =
          res.data?.products || res.data?.items || res.data?.data || res.data;

        if (active && Array.isArray(list) && list.length > 0) {
          const normalized: ExtendedMenuItem[] = list.map((raw: Record<string, unknown>, idx: number) => {
            const id = String(raw._id || raw.id || `item-${idx}`);
            const itemName = String(raw.itemName || raw.name || "Pizza Item");
            const images =
              Array.isArray(raw.images) && raw.images.length > 0
                ? (raw.images as string[])
                : raw.image
                ? [String(raw.image)]
                : [FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]];

            return {
              ...(raw as unknown as ExtendedMenuItem),
              _id: id,
              itemName,
              name: itemName,
              category: (raw.category || "Classic Pizzas") as MenuItem["category"],
              price: Number(raw.price ?? 0),
              location: String(raw.location || "Dhaka"),
              description: String(raw.description || ""),
              images,
              status: (raw.status || "approved") as MenuItem["status"],
              averageRating: Number(raw.averageRating ?? 4.7),
              vendorId: (raw.vendorId || "PizzaHub") as MenuItem["vendorId"],
              createdAt: String(raw.createdAt || ""),
            };
          });

          // Merge defaults if a searched-style demo item isn't in DB yet
          const existingNames = new Set(
            normalized.map((i) => normalizeText(i.itemName || i.name))
          );
          const extraDefaults = DEFAULT_MENU_ITEMS.filter(
            (d) => !existingNames.has(normalizeText(d.itemName))
          );

          setItems([...normalized, ...extraDefaults]);
        }
      } catch {
        if (active) {
          setItems(DEFAULT_MENU_ITEMS);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMenu();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    items.forEach((i) => {
      if (i.category) set.add(String(i.category));
    });
    return Array.from(set);
  }, [items]);

  const locations = useMemo(() => {
    const set = new Set<string>(["All"]);
    items.forEach((i) => {
      if (i.location) set.add(String(i.location));
    });
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = normalizeText(search);
    const words = q.split(/\s+/).filter(Boolean);

    const list = items.filter((item) => {
      const vendorText =
        typeof item.vendorId === "object" && item.vendorId !== null
          ? `${(item.vendorId as { businessName?: string; name?: string }).businessName || ""} ${
              (item.vendorId as { name?: string }).name || ""
            }`
          : String(item.vendorId || "");

      const haystack = normalizeText(
        `${item.itemName || ""} ${item.name || ""} ${item.category || ""} ${
          item.location || ""
        } ${item.description || ""} ${item.vendorName || ""} ${vendorText}`
      );

      const matchesSearch =
        words.length === 0 || words.every((word) => haystack.includes(word));
      const matchesCategory =
        category === "All" || String(item.category) === category;
      const matchesLocation =
        location === "All" || String(item.location) === location;

      return matchesSearch && matchesCategory && matchesLocation;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [items, search, category, location, sortBy]);

  const handleReset = () => {
    setSearch("");
    setCategory("All");
    setLocation("All");
    setSortBy("default");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF7F5] dark:bg-[#140D0C] text-[#1F1412] dark:text-[#FFFBF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D92B2B]">
            Freshly Prepared
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Browse Pizza Menu</h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Search by pizza name, filter by category or city/area, and sort by price.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search className="h-4 w-4 text-[#8B7A75] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pizza name, e.g. Garden Veggie Supreme"
              className="pl-10 bg-white dark:bg-[#1F1412]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-2 rounded-md border border-input bg-white dark:bg-[#1F1412] px-3 py-2 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="md:col-span-2 rounded-md border border-input bg-white dark:bg-[#1F1412] px-3 py-2 text-sm"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="md:col-span-2 rounded-md border border-input bg-white dark:bg-[#1F1412] px-3 py-2 text-sm"
          >
            <option value="default">default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-sm text-[#6B5752] dark:text-[#C7B2AC]">
          <span>Showing {filteredItems.length} menu item(s)</span>
          {(search || category !== "All" || location !== "All" || sortBy !== "default") && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 hover:text-[#D92B2B]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#6B5752]">
            Loading menu items...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 text-center space-y-3 rounded-2xl bg-white dark:bg-[#1F1412] shadow-sm">
            <p className="text-base font-semibold">No matching menu items found</p>
            <p className="text-sm text-[#6B5752]">
              Try clearing your search keyword or choosing a different category or location filter.
            </p>
            <Button onClick={handleReset} variant="outline">
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredItems.map((item) => (
              <MenuItemCard key={item._id} item={item} elevated />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}