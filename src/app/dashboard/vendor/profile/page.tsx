"use client";

import React, { useState, useEffect } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function VendorProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState<string>("");
  const [businessName, setBusinessName] = useState<string>("");
  const [image, setImage] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBusinessName(user.businessName || "");
      setImage(user.image || "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    try {
      setSaving(true);
      await api.patch("/users/profile", {
        name: name.trim(),
        businessName: businessName.trim(),
        image: image.trim(),
      });
      await refreshUser();
      toast.success("Vendor profile updated!");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to update profile.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell allowedRole="vendor">
      <div className="max-w-xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Vendor Profile Settings
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Manage your restaurant name, display name, and profile photo.
          </p>
        </div>

        <Card className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]">
          <CardHeader>
            <CardTitle className="text-lg">Restaurant Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email (Read-only)</Label>
                <Input id="email" value={user?.email || ""} disabled />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="name">Owner Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="businessName">Restaurant / Business Name</Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="image">Profile Image URL (Optional)</Label>
                <Input
                  id="image"
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                disabled={saving}
                className="bg-[#D92B2B] hover:bg-[#B91C1C] text-white"
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}