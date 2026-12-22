"use client";

import React, { useState } from "react";
import { X, Check, CreditCard, Lock, ArrowRight } from "lucide-react";

interface DemoCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  itemName: string;
  vendorName?: string;
  deliveryDate?: string;
  deliveryAddress?: string;
  amount: number;
  onPaymentSuccess?: () => void;
}

export default function DemoCheckoutModal({
  open,
  onClose,
  itemName,
  vendorName = "PizzaHub Kitchen",
  deliveryDate,
  deliveryAddress,
  amount,
  onPaymentSuccess,
}: DemoCheckoutModalProps) {
  const [step, setStep] = useState<"checkout" | "processing" | "complete">("checkout");

  if (!open) return null;

  const handlePay = () => {
    setStep("processing");
    setTimeout(() => {
      const newOrder = {
        _id: `ord-${Date.now()}`,
        itemName,
        vendorName,
        deliveryDate: deliveryDate || "",
        deliveryAddress: deliveryAddress || "",
        totalAmount: amount,
        price: amount,
        status: "Confirmed",
        createdAt: new Date().toISOString(),
      };

      try {
        const existingRaw = localStorage.getItem("pizzahub_demo_orders");
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const updated = [newOrder, ...(Array.isArray(existing) ? existing : [])];
        localStorage.setItem("pizzahub_demo_orders", JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }

      setStep("complete");
      onPaymentSuccess?.();
    }, 900);
  };

  const handleClose = () => {
    setStep("checkout");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl bg-[#FFF8F6] text-[#1F1412] shadow-2xl border border-[#F2E4D5] p-6">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#6B5752] hover:bg-black/5"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#D92B2B] text-white font-bold">
          P
        </div>

        {step === "complete" ? (
          <div className="space-y-5 py-2">
            <h2 className="text-2xl font-bold tracking-tight">Payment complete</h2>

            <div className="flex items-center justify-between rounded-xl border border-[#E5D5CE] bg-white/80 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1F1412]/30 text-xs font-semibold">
                  ✓
                </span>
                <div>
                  <p className="text-sm font-semibold">Demo payment</p>
                  <p className="text-xs text-[#6B5752]">
                    No real card or money is used
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-[#EFE3DE] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#5C4A45]">
                TEST MODE
              </span>
            </div>

            <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Check className="h-5 w-5" />
              </div>
              <p className="text-lg font-semibold">You&apos;re all set!</p>
              <p className="text-xs text-[#6B5752]">
                Your order for <span className="font-medium">{itemName}</span> is confirmed.
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-[#D92B2B] hover:bg-[#B91C1C] text-white py-3 text-sm font-semibold transition"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">
              Secure demo checkout
            </h2>

            <div className="flex items-center justify-between rounded-xl border border-[#E5D5CE] bg-white/80 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1F1412]/30">
                  <Lock className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Demo payment</p>
                  <p className="text-xs text-[#6B5752]">
                    No real card or money is used
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-[#EFE3DE] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#5C4A45]">
                TEST MODE
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E5D5CE] bg-white/70 px-4 py-3">
              <div className="min-w-0 pr-3">
                <p className="text-sm font-semibold truncate">{itemName}</p>
                <p className="text-xs text-[#6B5752] truncate">
                  {vendorName}
                  {deliveryDate ? ` · Delivery ${deliveryDate}` : ""}
                  {deliveryAddress ? ` · ${deliveryAddress}` : ""}
                </p>
              </div>
              <p className="text-base font-bold shrink-0">${amount.toFixed(2)}</p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#6B5D5A] to-[#4A3F3D] p-5 text-white shadow-inner space-y-8">
              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-white/80">
                <span>Demo Card</span>
                <CreditCard className="h-4 w-4" />
              </div>
              <p className="text-lg font-mono tracking-[0.22em]">
                •••• •••• •••• 4242
              </p>
              <div className="flex items-center justify-between text-xs text-white/80">
                <span>VISA</span>
                <span>12/30</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={step === "processing"}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#D92B2B] hover:bg-[#B91C1C] disabled:opacity-70 text-white py-3.5 text-sm font-semibold transition"
            >
              <span>
                {step === "processing"
                  ? "Processing..."
                  : `Pay $${amount.toFixed(2)}`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}