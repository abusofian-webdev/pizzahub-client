"use client";

import React, { useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Crown } from "lucide-react";
import { toast } from "sonner";

export default function VendorSubscriptionPage() {
  const { user } = useAuth();
  const [loadingCheckout, setLoadingCheckout] = useState<boolean>(false);

  const isPremium = user?.subscriptionPlan === "premium";

  const handleUpgrade = async () => {
    try {
      setLoadingCheckout(true);
      const res = await api.post("/stripe/create-checkout-session", {
        plan: "premium",
      });
      const checkoutUrl = res.data?.url || res.data?.checkoutUrl;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        toast.error("Could not start Stripe Checkout session.");
        setLoadingCheckout(false);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to initiate subscription upgrade.";
      toast.error(msg);
      setLoadingCheckout(false);
    }
  };

  return (
    <DashboardShell allowedRole="vendor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Subscription Plan
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Upgrade to Premium to publish unlimited active menu items and get featured visibility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Free Plan */}
          <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Free Plan</CardTitle>
                {!isPremium && <Badge>Current Plan</Badge>}
              </div>
              <CardDescription>Essential tools to get started</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-3xl font-extrabold">৳0 <span className="text-sm font-normal text-muted-foreground">/ month</span></p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Max 3 active menu items</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Basic vendor dashboard</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Customer order management</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Premium Plan */}
          <Card className="border-2 border-[#F97316] bg-white dark:bg-[#1F1412]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-[#F97316]" />
                  <span>Premium Plan</span>
                </CardTitle>
                {isPremium && <Badge className="bg-[#F97316] text-white">Active</Badge>}
              </div>
              <CardDescription>Grow faster with unlimited items &amp; spotlight placement</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-3xl font-extrabold text-[#D92B2B]">
                Premium <span className="text-sm font-normal text-muted-foreground">subscription via Stripe</span>
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316]" />
                  <span>Unlimited active menu items</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316]" />
                  <span>Premium vendor badge</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316]" />
                  <span>Featured menu placement on homepage</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316]" />
                  <span>All Free plan features included</span>
                </li>
              </ul>

              {isPremium ? (
                <Button disabled className="w-full" variant="outline">
                  You are already on Premium
                </Button>
              ) : (
                <Button
                  onClick={handleUpgrade}
                  disabled={loadingCheckout}
                  className="w-full bg-[#D92B2B] hover:bg-[#B91C1C] text-white font-semibold"
                >
                  {loadingCheckout ? "Redirecting to Stripe..." : "Upgrade to Premium"}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}