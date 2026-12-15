"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PaymentSuccessPage() {
  const { refreshUser } = useAuth();

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full text-center border-[#F2E4D5] dark:border-[#33211E]">
        <CardHeader className="space-y-3">
          <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
          <CardTitle className="text-2xl font-bold">
            Payment Received
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Thank you! Your Stripe payment has been submitted. Your subscription status is updated once verified by our webhook.
          </p>
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(
              buttonVariants(),
              "w-full bg-[#D92B2B] hover:bg-[#B91C1C] text-white"
            )}
          >
            Back to Subscription
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}