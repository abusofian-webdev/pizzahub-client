import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PaymentCancelPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full text-center border-[#F2E4D5] dark:border-[#33211E]">
        <CardHeader className="space-y-3">
          <XCircle className="h-14 w-14 text-[#D92B2B] mx-auto" />
          <CardTitle className="text-2xl font-bold">
            Payment Cancelled
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Your Stripe Checkout session was cancelled. No charges were completed and your current plan remains unchanged.
          </p>
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            Return to Subscription
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}