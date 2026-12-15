import React from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 text-center space-y-4">
      <p className="text-5xl font-extrabold text-[#D92B2B]">404</p>
      <h1 className="text-2xl font-bold">Page Not Found</h1>
      <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC] max-w-md">
        The page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="flex items-center gap-3 pt-2">
        <Link
          href="/"
          className={cn(
            buttonVariants(),
            "bg-[#D92B2B] hover:bg-[#B91C1C] text-white"
          )}
        >
          Go Home
        </Link>
        <Link
          href="/menu"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Browse Menu
        </Link>
      </div>
    </div>
  );
}