"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { MenuItem } from "@/types";
import MenuItemCard from "@/components/menu/MenuItemCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, RotateCcw, ArrowUpDown } from "lucide-react";

const CATEGORIES = [
  "All",
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

function MenuContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [sortOrder, setSortOrder] = useState<string>("default");

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    let active = true;
    async function fetchMenu() {
      try {
        setLoading(true);
        const res = await api.get("/products", {
          params: { status: "approved" },
        });
        const list: MenuItem[] = Array.isArray(res.data)
          ? res.data
          : res.data?.items || res.data?.products || [];

        const approved = list.filter((item) => item.status === "approved");
        if (active) {
          setItems(approved);
        }
      } catch {
        if (active) {
          setItems([]);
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

  const locations = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((item) => item.location).filter(Boolean))
    );
    return ["All", ...unique];
  }, [items]);

  const filteredAndSortedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const result = items.filter((item) => {
      const matchesName = !q || item.itemName.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesLocation =
        selectedLocation === "All" || item.location === selectedLocation;
      return matchesName && matchesCategory && matchesLocation;
    });

    if (sortOrder === "price-asc") {
      return [...result].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === "price-desc") {
      return [...result].sort((a, b) => b.price - a.price);
    }
    return result;
  }, [items, searchQuery, selectedCategory, selectedLocation, sortOrder]);

  const handleReset = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedLocation("All");
    setSortOrder("default");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
          Freshly Prepared
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Browse Pizza Menu
        </h1>
        <p className="text-sm sm:text-base text-[#6B5752] dark:text-[#C7B2AC]">
          Search by pizza name, filter by category or city/area, and sort by price.
        </p>
      </div>

      {/* Search, Filter & Sort Controls */}
      <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-[#6B5752] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search pizza by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Category Filter */}
          <Select
            value={selectedCategory}
            onValueChange={(val) => setSelectedCategory(val || "All")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Location Filter */}
          <Select
            value={selectedLocation}
            onValueChange={(val) => setSelectedLocation(val || "All")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc === "All" ? "All Locations" : loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Price Sort */}
          <Select
            value={sortOrder}
            onValueChange={(val) => setSortOrder(val || "default")}
          >
            <SelectTrigger>
              <ArrowUpDown className="h-3.5 w-3.5 mr-1.5 text-[#F97316]" />
              <SelectValue placeholder="Sort by Price" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default Order</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Results Count & Reset */}
      <div className="flex items-center justify-between text-sm text-[#6B5752] dark:text-[#C7B2AC]">
        <span>
          Showing <strong>{filteredAndSortedItems.length}</strong> menu item(s)
        </span>
        {(searchQuery ||
          selectedCategory !== "All" ||
          selectedLocation !== "All" ||
          sortOrder !== "default") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-[#D92B2B]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </Button>
        )}
      </div>

      {/* Menu Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx} className="overflow-hidden">
              <Skeleton className="h-48 w-full" />
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredAndSortedItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#F2E4D5] dark:border-[#33211E] p-12 text-center space-y-3 bg-white/60 dark:bg-[#1F1412]/50">
          <h3 className="text-lg font-semibold">No matching menu items found</h3>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC] max-w-md mx-auto">
            Try clearing your search keyword or choosing a different category or location filter.
          </p>
          <Button onClick={handleReset} variant="outline" className="mt-2">
            Clear All Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedItems.map((item) => (
            <MenuItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full rounded-xl" />
          ))}
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}