"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import api from "@/lib/api";
import { User } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function AdminManageUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [togglingId, setTogglingId] = useState<string>("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/users");
      const list: User[] = Array.isArray(res.data)
        ? res.data
        : res.data?.users || [];
      setUsers(list);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesQuery =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, search, roleFilter]);

  const handleToggleBlock = async (targetUser: User) => {
    const userId = targetUser._id || targetUser.id;
    const nextBlocked = !targetUser.isBlocked;

    try {
      setTogglingId(userId);
      await api.patch(`/admin/users/${userId}/block`, {
        isBlocked: nextBlocked,
      });
      toast.success(
        nextBlocked
          ? `${targetUser.name} has been blocked.`
          : `${targetUser.name} has been unblocked.`
      );
      setUsers((prev) =>
        prev.map((u) =>
          (u._id || u.id) === userId ? { ...u, isBlocked: nextBlocked } : u
        )
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to update user block status.";
      toast.error(msg);
    } finally {
      setTogglingId("");
    }
  };

  return (
    <DashboardShell allowedRole="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Manage Users
          </h1>
          <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
            Search users, filter by role, and block or unblock accounts.
          </p>
        </div>

        {/* Search & Role Filter */}
        <Card className="border-[#F2E4D5] dark:border-[#33211E]">
          <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#6B5752] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="all">All Roles</option>
              <option value="customer">Customer</option>
              <option value="vendor">Vendor</option>
              <option value="admin">Admin</option>
            </select>
          </CardContent>
        </Card>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <Card className="p-10 text-center border-[#F2E4D5] dark:border-[#33211E]">
            <p className="font-semibold">No users match your filter.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredUsers.map((u) => {
              const uid = u._id || u.id;
              return (
                <Card
                  key={uid}
                  className="border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412]"
                >
                  <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{u.name}</span>
                        <Badge variant="secondary" className="capitalize">
                          {u.role}
                        </Badge>
                        {u.isBlocked && (
                          <Badge variant="destructive">Blocked</Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#6B5752] dark:text-[#C7B2AC]">
                        {u.email}
                        {u.businessName ? ` • Restaurant: ${u.businessName}` : ""}
                      </p>
                    </div>

                    {u.role !== "admin" && (
                      <Button
                        size="sm"
                        variant={u.isBlocked ? "outline" : "destructive"}
                        disabled={togglingId === uid}
                        onClick={() => handleToggleBlock(u)}
                        className="gap-1.5"
                      >
                        {u.isBlocked ? (
                          <>
                            <ShieldCheck className="h-4 w-4 text-emerald-600" />
                            <span>Unblock</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="h-4 w-4" />
                            <span>Block</span>
                          </>
                        )}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}