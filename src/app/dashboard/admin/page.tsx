"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  CreditCard,
  KeyRound,
  BarChart3,
  Loader2,
  Plus,
  Trash2,
  Copy,
  Check,
  Ban,
  Unlock,
  Lock,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/providers/AuthProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/dashboardApi";
import type {
  AccessCodeItem,
  EnrollmentItem,
  ManagedUser,
} from "@/types/phase4";

function AdminContent() {
  const { user: currentAdmin } = useAuth();
  const [tab, setTab] = useState<"overview" | "users" | "codes" | "payments">("overview");
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [codes, setCodes] = useState<AccessCodeItem[]>([]);
  const [payments, setPayments] = useState<EnrollmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [newCode, setNewCode] = useState({
    code: "",
    label: "",
    maxUses: "30",
  });

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [uRes, cRes, pRes] = await Promise.allSettled([
        apiRequest<{ users?: ManagedUser[]; data?: ManagedUser[] }>("/api/users"),
        apiRequest<{ codes?: AccessCodeItem[]; accessCodes?: AccessCodeItem[]; data?: AccessCodeItem[] }>("/api/access-codes"),
        apiRequest<{ enrollments?: EnrollmentItem[]; data?: EnrollmentItem[] }>("/api/enrollments/all"),
      ]);
      if (uRes.status === "fulfilled")
        setUsers(uRes.value.users || uRes.value.data || []);
      if (cRes.status === "fulfilled")
        setCodes(
          cRes.value.codes || cRes.value.accessCodes || cRes.value.data || []
        );
      if (pRes.status === "fulfilled")
        setPayments(pRes.value.enrollments || pRes.value.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const paidPayments = payments.filter((p) =>
    ["paid", "approved", "completed"].includes(p.status)
  );
  const totalBdt = paidPayments
    .filter((p) => p.currency === "BDT")
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalUsd = paidPayments
    .filter((p) => p.currency === "USD")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const chartData = [
    { name: "Students", count: users.filter((u) => u.role === "student").length },
    { name: "Instructors", count: users.filter((u) => u.role === "instructor").length },
    { name: "Admins", count: users.filter((u) => u.role === "admin").length },
    { name: "Paid", count: paidPayments.length },
    { name: "Pending", count: payments.filter((p) => p.status === "pending").length },
  ];

  const handleRoleChange = async (id: string, role: string) => {
    try {
      await apiRequest(`/api/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success("User role updated.");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not update role.");
    }
  };

  const handleToggleBlock = async (userId: string, u: ManagedUser) => {
    try {
      await apiRequest(`/api/users/${userId}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !u.isBlocked }),
      });
      toast.success(u.isBlocked ? "User unblocked." : "User blocked.");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Action failed.");
    }
  };

  const handleToggleTools = async (userId: string, u: ManagedUser) => {
    try {
      await apiRequest(`/api/users/${userId}/tools-access`, {
        method: "PATCH",
        body: JSON.stringify({ hasToolsAccess: !u.hasToolsAccess }),
      });
      toast.success(
        u.hasToolsAccess ? "Tools access revoked." : "Tools access granted."
      );
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not update tools access.");
    }
  };

  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/access-codes", {
        method: "POST",
        body: JSON.stringify({
          code: newCode.code.trim().toUpperCase() || undefined,
          label: newCode.label.trim() || "Offline Batch",
          maxUses: Number(newCode.maxUses) || 30,
        }),
      });
      toast.success("Cohort access code created!");
      setNewCode({ code: "", label: "", maxUses: "30" });
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not create code.");
    }
  };

  const handleDeleteCode = async (id: string) => {
    try {
      await apiRequest(`/api/access-codes/${id}`, { method: "DELETE" });
      toast.success("Code deleted.");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not delete code.");
    }
  };

  const copyCode = async (item: AccessCodeItem) => {
    await navigator.clipboard.writeText(item.code);
    setCopiedId(item._id);
    toast.success(`Copied ${item.code}`);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
          Admin Control Center
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage users, roles, tools access, cohort codes, and live payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Total Users</span>
            <Users className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-3xl font-semibold">{users.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Revenue (BDT)</span>
            <CreditCard className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-3xl font-semibold">৳{totalBdt}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Revenue (USD)</span>
            <CreditCard className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-semibold">${totalUsd}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Cohort Codes</span>
            <KeyRound className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-3xl font-semibold">{codes.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["overview", "users", "codes", "payments"] as const).map((t) => (
          <Button
            key={t}
            variant={tab === t ? "default" : "outline"}
            size="sm"
            onClick={() => setTab(t)}
            className="capitalize"
          >
            {t}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      ) : tab === "overview" ? (
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-xl font-semibold">Platform Snapshot</h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#1B4332" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : tab === "users" ? (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card p-5">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Tools Access</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    No users found.
                  </td>
                </tr>
              ) : users.map((u) => {
                const userId = u._id || u.id || "";
                const isSelf = currentAdmin?.email === u.email;
                return (
                  <tr key={userId || u.email}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(userId, e.target.value)}
                        className="rounded-md border border-border bg-background px-2 py-1 text-xs disabled:opacity-50"
                      >
                        <option value="student">student</option>
                        <option value="instructor">instructor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <Button
                        variant={u.hasToolsAccess ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleToggleTools(userId, u)}
                      >
                        {u.hasToolsAccess ? (
                          <Unlock className="mr-1.5 h-3.5 w-3.5" />
                        ) : (
                          <Lock className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        {u.hasToolsAccess ? "Granted" : "Locked"}
                      </Button>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={
                          u.isBlocked
                            ? "text-xs font-medium text-red-500"
                            : "text-xs font-medium text-emerald-600 dark:text-emerald-400"
                        }
                      >
                        {u.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isSelf}
                        onClick={() => handleToggleBlock(userId, u)}
                      >
                        <Ban className="mr-1.5 h-3.5 w-3.5" />
                        {u.isBlocked ? "Unblock" : "Block"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : tab === "codes" ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCode}
            className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-4"
          >
            <div className="space-y-1.5">
              <Label>Code (optional)</Label>
              <Input
                value={newCode.code}
                onChange={(e) => setNewCode({ ...newCode, code: e.target.value })}
                placeholder="AUTO if empty"
                className="uppercase"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Batch Label</Label>
              <Input
                value={newCode.label}
                onChange={(e) => setNewCode({ ...newCode, label: e.target.value })}
                placeholder="Hathazari Batch 01"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Max Uses</Label>
              <Input
                type="number"
                value={newCode.maxUses}
                onChange={(e) => setNewCode({ ...newCode, maxUses: e.target.value })}
              />
            </div>
            <div className="sm:col-span-4">
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                Generate Cohort Code
              </Button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card p-5">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4">Code</th>
                  <th className="py-2 pr-4">Label</th>
                  <th className="py-2 pr-4">Used</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {codes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No access codes yet. Generate your first code above.
                    </td>
                  </tr>
                ) : codes.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 pr-4 font-mono font-semibold">{c.code}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{c.label || "—"}</td>
                    <td className="py-3 pr-4">
                      {c.usedCount} / {c.maxUses}
                    </td>
                    <td className="py-3 text-right space-x-1">
                      <Button variant="ghost" size="sm" onClick={() => copyCode(c)}>
                        {copiedId === c._id ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCode(c._id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card p-5">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Item</th>
                <th className="py-2 pr-4">Provider</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    No payments yet.
                  </td>
                </tr>
              ) : payments.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{p.studentId?.name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{p.studentId?.email}</p>
                  </td>
                  <td className="py-3 pr-4">
                    {p.type === "tools_pass"
                      ? "Tools-Only Pass"
                      : p.courseId?.title || "Course"}
                  </td>
                  <td className="py-3 pr-4 capitalize text-muted-foreground">
                    {p.paymentMethod}
                  </td>
                  <td className="py-3 pr-4 font-medium">
                    {p.currency === "BDT" ? `৳${p.amount}` : `$${p.amount}`} {p.currency}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={p.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminContent />
    </ProtectedRoute>
  );
}