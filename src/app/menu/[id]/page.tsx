"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { MenuItem, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MapPin,
  Store,
  Heart,
  Star,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

function MenuItemDetailsContent() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [mounted, setMounted] = useState<boolean>(false);
  const [item, setItem] = useState<MenuItem | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Order Form State
  const [deliveryDate, setDeliveryDate] = useState<string>("");
  const [deliveryAddress, setDeliveryAddress] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [submittingOrder, setSubmittingOrder] = useState<boolean>(false);

  // Review Form State
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!authLoading && !user) {
      router.replace("/sign-in");
    }
  }, [mounted, authLoading, user, router]);

  useEffect(() => {
    if (!mounted || !id || authLoading || !user) return;

    let active = true;
    async function loadItem() {
      try {
        setLoading(true);
        setErrorMsg("");
        const res = await api.get(`/products/${id}`);
        const data: MenuItem = res.data?.item || res.data?.product || res.data;

        if (!data || !data._id) {
          throw new Error("Menu item not found");
        }

        if (active) {
          setItem(data);
          const firstImg =
            data.images && data.images.length > 0 && data.images[0]
              ? data.images[0]
              : "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80";
          setActiveImage(firstImg);
        }
      } catch (err: unknown) {
        const messageText =
          (err as { response?: { data?: { message?: string } }; message?: string })
            ?.response?.data?.message ||
          (err as Error)?.message ||
          "Failed to load item details";
        if (active) {
          setErrorMsg(messageText);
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
  }, [mounted, id, authLoading, user]);

  if (!mounted || authLoading || (!user && !authLoading)) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Skeleton className="h-96 w-full rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (errorMsg || !item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="h-12 w-12 text-[#D92B2B] mx-auto" />
        <h1 className="text-2xl font-bold">Item Unavailable</h1>
        <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
          {errorMsg || "This menu item could not be found."}
        </p>
        <Button onClick={() => router.push("/menu")}>Back to Menu</Button>
      </div>
    );
  }

  const vendorObj =
    typeof item.vendorId === "object" && item.vendorId !== null
      ? (item.vendorId as User)
      : null;

  const vendorIdString = vendorObj?._id || vendorObj?.id || String(item.vendorId);
  const currentUserId = user?._id || user?.id;
  const isOwnItem = Boolean(currentUserId && vendorIdString === currentUserId);
  const isOrderable = item.status === "approved";

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      router.push("/sign-in");
      return;
    }

    if (user.role !== "customer") {
      toast.error("Only customer accounts can place orders.");
      return;
    }

    if (isOwnItem) {
      toast.error("You cannot place an order on your own menu item.");
      return;
    }

    if (!isOrderable) {
      toast.error("This item is not currently available for ordering.");
      return;
    }

    if (!deliveryDate || !deliveryAddress.trim()) {
      toast.error("Please provide both delivery date and delivery address.");
      return;
    }

    try {
      setSubmittingOrder(true);
      await api.post("/orders", {
        itemId: item._id,
        vendorId: vendorIdString,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim(),
      });
      toast.success("Order placed successfully! Check your dashboard for status.");
      setDeliveryDate("");
      setDeliveryAddress("");
      setMessage("");
      router.push("/dashboard/customer/orders");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not place order. Please try again.";
      toast.error(msg);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Please write a short review comment.");
      return;
    }

    try {
      setSubmittingReview(true);
      const res = await api.post(`/products/${item._id}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      const updatedItem = res.data?.item || res.data?.product;
      if (updatedItem) {
        setItem(updatedItem);
      } else {
        setItem((prev) =>
          prev
            ? {
                ...prev,
                reviews: [
                  ...(prev.reviews || []),
                  {
                    userId: currentUserId || "",
                    userName: user?.name || "Customer",
                    rating,
                    comment: comment.trim(),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : prev
        );
      }
      setComment("");
      setRating(5);
      toast.success("Review submitted!");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to submit review.";
      toast.error(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  const gallery =
    item.images && item.images.length > 0
      ? item.images
      : [
          "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
        ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Image Gallery */}
        <div className="space-y-3">
          <div className="h-80 sm:h-96 w-full rounded-xl overflow-hidden border border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
            <img
              src={activeImage || gallery[0]}
              alt={item.itemName}
              className="h-full w-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`h-16 w-20 rounded-lg overflow-hidden border-2 shrink-0 ${
                    activeImage === imgUrl
                      ? "border-[#D92B2B]"
                      : "border-transparent opacity-75"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${item.itemName} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Item Details & Order Form */}
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge className="bg-[#FFFBF5] dark:bg-[#1F1412] text-[#D92B2B] border border-[#F2E4D5] dark:border-[#33211E]">
                  {item.category}
                </Badge>
                {vendorObj?.subscriptionPlan === "premium" && (
                  <Badge className="bg-[#F97316] text-white gap-1">
                    <Sparkles className="h-3 w-3" />
                    Premium Vendor
                  </Badge>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleWishlist(item)}
                className="gap-1.5"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isWishlisted(item._id)
                      ? "fill-[#D92B2B] text-[#D92B2B]"
                      : ""
                  }`}
                />
                <span>{isWishlisted(item._id) ? "Saved" : "Save"}</span>
              </Button>
            </div>

            <h1 className="text-3xl font-bold tracking-tight">{item.itemName}</h1>
            <p className="text-2xl font-extrabold text-[#D92B2B] dark:text-[#EF4444]">
              ৳{item.price}
            </p>

            <p className="text-sm sm:text-base text-[#6B5752] dark:text-[#C7B2AC] leading-relaxed">
              {item.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm text-[#6B5752] dark:text-[#C7B2AC]">
              <span className="inline-flex items-center gap-1.5">
                <Store className="h-4 w-4 text-[#F97316]" />
                <strong className="text-[#1F1412] dark:text-[#FFFBF5]">
                  {vendorObj?.businessName || vendorObj?.name || "Local Pizzeria"}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#F97316]" />
                <span>{item.location}</span>
              </span>
            </div>
          </div>

          {/* Order Box */}
          <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
            <CardHeader>
              <CardTitle className="text-lg">Place Your Order</CardTitle>
            </CardHeader>
            <CardContent>
              {!isOrderable ? (
                <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-sm flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    This item is currently {item.status} and cannot be ordered.
                  </span>
                </div>
              ) : user?.role === "admin" ? (
                <div className="p-4 rounded-lg bg-muted text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                  Admin accounts cannot place customer food orders.
                </div>
              ) : isOwnItem ? (
                <div className="p-4 rounded-lg bg-muted text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                  You cannot place an order on your own restaurant item.
                </div>
              ) : (
                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="deliveryDate">Delivery Date *</Label>
                    <Input
                      id="deliveryDate"
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="deliveryAddress">Delivery Address *</Label>
                    <Input
                      id="deliveryAddress"
                      placeholder="House, road, area, city..."
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="orderMessage">
                      Additional Message / Special Instructions
                    </Label>
                    <Textarea
                      id="orderMessage"
                      placeholder="Extra chili flakes, call on arrival, crust preference..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submittingOrder}
                    className="w-full bg-[#D92B2B] hover:bg-[#B91C1C] text-white font-semibold"
                  >
                    {submittingOrder ? "Placing Order..." : "Confirm Order"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-[#F2E4D5] dark:border-[#33211E]">
        <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
          <CardHeader>
            <CardTitle className="text-lg">Leave a Review</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddReview} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="rating">Rating (1 to 5)</Label>
                <select
                  id="rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "Star" : "Stars"}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reviewComment">Your Feedback</Label>
                <Textarea
                  id="reviewComment"
                  placeholder="How was the crust, cheese, and delivery?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={submittingReview}
                variant="outline"
                className="w-full"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
          <CardHeader>
            <CardTitle className="text-lg">
              Customer Reviews ({item.reviews?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!item.reviews || item.reviews.length === 0 ? (
              <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                No reviews yet. Be the first to share your experience!
              </p>
            ) : (
              item.reviews.map((rev, index) => (
                <div
                  key={rev._id || index}
                  className="p-3.5 rounded-lg border border-[#F2E4D5] dark:border-[#33211E] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {rev.userName || "Customer"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function MenuItemDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <MenuItemDetailsContent />
    </Suspense>
  );
}