"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { MenuItem, User } from "@/types";
import MenuItemCard from "@/components/menu/MenuItemCard";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Flame,
  ShieldCheck,
  Clock,
  Store,
  Search,
  UtensilsCrossed,
  Bike,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  {
    name: "Classic Pizzas",
    desc: "Timeless Margherita, Pepperoni & cheesy oven classics.",
  },
  {
    name: "Vegetarian Pizzas",
    desc: "Fresh garden veggies, olives, sweet corn & herbs.",
  },
  {
    name: "Meat Lovers",
    desc: "Loaded with savory chicken, beef, sausage & smoky bites.",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    desc: "Chef-crafted signature recipes & bold fusion flavors.",
  },
  {
    name: "Sides & Appetizers",
    desc: "Garlic bread, cheesy sticks, wings & crispy starters.",
  },
  {
    name: "Beverages & Desserts",
    desc: "Chilled drinks & sweet treats to complete your meal.",
  },
];

const FALLBACK_FEATURED_ITEMS: MenuItem[] = [
  {
    _id: "sample-1",
    itemName: "Garden Veggie Supreme",
    description: "Fresh bell peppers, black olives, sweet corn, mushrooms & mozzarella.",
    price: 550,
    category: "Vegetarian Pizzas",
    location: "GEC Circle, Chattogram",
    status: "approved",
    images: [
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
    ],
    vendorId: { _id: "v1", name: "Bottega Pizzeria", businessName: "Bottega Pizzeria" },
    reviews: [{ rating: 4.8 }],
  },
  {
    _id: "sample-2",
    itemName: "The Classic Margherita",
    description: "San Marzano tomato sauce, fresh mozzarella, sweet basil & olive oil.",
    price: 480,
    category: "Classic Pizzas",
    location: "Agrabad, Chattogram",
    status: "approved",
    images: [
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
    ],
    vendorId: { _id: "v2", name: "Napoli Hearth", businessName: "Napoli Hearth" },
    reviews: [{ rating: 4.9 }],
  },
  {
    _id: "sample-3",
    itemName: "Hot Honey Pepperoni",
    description: "Crispy pepperoni cups, melted mozzarella & warm chili honey drizzle.",
    price: 650,
    category: "Meat Lovers",
    location: " Nasirabad, Chattogram",
    status: "approved",
    images: [
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
    ],
    vendorId: { _id: "v3", name: "Little Oven Co.", businessName: "Little Oven Co." },
    reviews: [{ rating: 4.7 }],
  },
  {
    _id: "sample-4",
    itemName: "Four Cheese Truffle",
    description: "Mozzarella, cheddar, parmesan & creamy ricotta with roasted garlic.",
    price: 620,
    category: "Specialty / Gourmet Pizzas",
    location: "Panchlaish, Chattogram",
    status: "approved",
    images: [
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    ],
    vendorId: { _id: "v4", name: "Artisan Slice", businessName: "Artisan Slice" },
    reviews: [{ rating: 4.8 }],
  },
  {
    _id: "sample-5",
    itemName: "Smoky BBQ Chicken",
    description: "Grilled chicken chunks, red onions, cilantro & smoky BBQ sauce.",
    price: 590,
    category: "Meat Lovers",
    location: "Halishahar, Chattogram",
    status: "approved",
   images: [
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    ],
    vendorId: { _id: "v5", name: "Firewood Kitchen", businessName: "Firewood Kitchen" },
    reviews: [{ rating: 4.6 }],
  },
  {
    _id: "sample-6",
    itemName: "Mediterranean Olive & Feta",
    description: "Kalamata olives, cherry tomatoes, spinach & crumbled feta cheese.",
    price: 540,
    category: "Vegetarian Pizzas",
    location: "Chawk Bazar, Chattogram",
    status: "approved",
    images: [
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=800&q=80",
    ],
    vendorId: { _id: "v6", name: "Bella Crust", businessName: "Bella Crust" },
    reviews: [{ rating: 4.9 }],
  },
] as unknown as MenuItem[];

const WHY_CHOOSE_ITEMS = [
  {
    icon: Flame,
    title: "Freshly Baked to Order",
    desc: "Every pizza is prepared fresh with quality dough, rich sauces, and generous toppings.",
  },
  {
    icon: Store,
    title: "Trusted Local Pizzerias",
    desc: "Order from verified neighborhood restaurants and featured premium kitchens.",
  },
  {
    icon: Clock,
    title: "Scheduled & Timely Delivery",
    desc: "Choose your preferred delivery date and address with transparent order status updates.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Protected & Reliable",
    desc: "Built with secure authentication, clear order controls, and dedicated support.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    icon: Search,
    title: "Browse & Filter",
    desc: "Explore pizzas by category, search by name, or filter by restaurant location.",
  },
  {
    step: "02",
    icon: UtensilsCrossed,
    title: "Place Your Order",
    desc: "Pick your favorite pizza, set your delivery date and address, and submit with notes.",
  },
  {
    step: "03",
    icon: Bike,
    title: "Track & Enjoy",
    desc: "Watch your order progress from Pending to Accepted as it heads to your door.",
  },
];

export default function HomePage() {
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function fetchFeatured() {
      try {
        setLoading(true);
        const res = await api.get("/products", {
          params: { status: "approved", limit: 12 },
        });
        const list: MenuItem[] = Array.isArray(res.data)
          ? res.data
          : res.data?.items || res.data?.products || [];

        const approvedActive = list.filter(
          (item) => item.status === "approved"
        );

        approvedActive.sort((a, b) => {
          const aPrem =
            typeof a.vendorId === "object" &&
            (a.vendorId as User)?.subscriptionPlan === "premium"
              ? 1
              : 0;
          const bPrem =
            typeof b.vendorId === "object" &&
            (b.vendorId as User)?.subscriptionPlan === "premium"
              ? 1
              : 0;
          return bPrem - aPrem;
        });

        if (active) {
          setFeaturedItems(
            approvedActive.length > 0
              ? approvedActive.slice(0, 6)
              : FALLBACK_FEATURED_ITEMS
          );
        }
      } catch {
        if (active) {
          setFeaturedItems(FALLBACK_FEATURED_ITEMS);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Banner Section */}
      <section className="relative overflow-hidden border-b border-[#F2E4D5] dark:border-[#33211E]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-[#1F1412]/90 via-[#1F1412]/75 to-[#1F1412]/45" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl space-y-5 text-white"
          >
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#F97316]/90 text-white">
              Fresh From The Oven
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Hot &amp; Fresh Pizza Delivered to Your Door
            </h1>
            <p className="text-base sm:text-lg text-[#FFFBF5]/85 leading-relaxed">
              Discover handcrafted pizzas, savory sides, and refreshing drinks from local pizzerias—ordered in seconds and delivered right when you want them.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/menu"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-[#D92B2B] hover:bg-[#B91C1C] text-white font-semibold inline-flex items-center gap-2"
                )}
              >
                <span>Explore Pizza Menu</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "bg-white/10 hover:bg-white/20 text-white border-white/30"
                )}
              >
                Join as Vendor
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Dynamic Section 1: Featured Menu Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
              Top Picks
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F1412] dark:text-[#FFFBF5]">
              Featured Menu Items
            </h2>
          </div>
          <Link
            href="/menu"
            className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
          >
            View All Pizzas
          </Link>
        </motion.div>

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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredItems.map((item) => (
              <MenuItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Dynamic Section 2: Pizza Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
            Explore Flavors
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F1412] dark:text-[#FFFBF5]">
            Pizza Categories
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/menu?category=${encodeURIComponent(cat.name)}`}
              className="group block h-full"
            >
              <Card className="h-full border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412] group-hover:border-[#D92B2B] transition-colors">
                <CardContent className="p-6 flex flex-col justify-between h-full space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold group-hover:text-[#D92B2B] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                      {cat.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-[#D92B2B] dark:text-[#EF4444]">
                    <span>Browse Category</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Extra Section 1: Why Choose PizzaHub? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
            Our Promise
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F1412] dark:text-[#FFFBF5]">
            Why Choose PizzaHub?
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="h-full border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
              >
                <CardContent className="p-6 space-y-3">
                  <div className="h-10 w-10 rounded-lg bg-[#FFFBF5] dark:bg-[#140D0C] border border-[#F2E4D5] dark:border-[#33211E] flex items-center justify-center text-[#D92B2B] dark:text-[#EF4444]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-base">{item.title}</h3>
                  <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC] leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 5. Extra Section 2: How PizzaHub Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
            Simple Process
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F1412] dark:text-[#FFFBF5]">
            How PizzaHub Works
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="h-full border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
              >
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-extrabold text-[#F97316]">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-[#D92B2B]" />
                  </div>
                  <h3 className="font-semibold text-lg">{item.title}</h3>
                  <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC] leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}