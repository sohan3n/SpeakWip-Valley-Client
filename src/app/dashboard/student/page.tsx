"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Clock, Loader2, Unlock, Lock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";
import { StatusBadge } from "@/components/StatusBadge";
import ToolsLockedGate from "@/components/shared/ToolsLockedGate";
import { buttonVariants } from "@/components/ui/button";
import { apiRequest } from "@/lib/dashboardApi";
import type { EnrollmentItem } from "@/types/phase4";

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{
        enrollments?: EnrollmentItem[];
        data?: EnrollmentItem[];
      }>("/api/enrollments/my");
      setEnrollments(res.enrollments || res.data || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load enrollments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeCount = enrollments.filter((e) =>
    ["paid", "approved", "completed"].includes(e.status)
  ).length;
  const pendingCount = enrollments.filter((e) => e.status === "pending").length;
  const hasTools = Boolean(user?.hasToolsAccess);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
            Welcome back, {user?.name?.split(" ")[0] || "Student"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your course enrollments and manage your practice studio access.
          </p>
        </div>
        <Link href="/courses" className={buttonVariants({ variant: "default" })}>
          Explore Courses
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Active Enrollments</span>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-foreground">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Pending Payments</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-foreground">{pendingCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Practice Tools</span>
            {hasTools ? (
              <Unlock className="h-4 w-4 text-emerald-500" />
            ) : (
              <Lock className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {hasTools ? "Unlocked" : "Locked"}
          </p>
        </div>
      </div>

      {!hasTools && <ToolsLockedGate onUnlocked={() => window.location.reload()} />}

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-serif text-xl font-semibold text-foreground">
          My Enrollments &amp; Payments
        </h2>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : enrollments.length === 0 ? (
          <div className="py-10 text-center text-muted-foreground">
            <BookOpen className="mx-auto h-8 w-8 opacity-50" />
            <p className="mt-2 text-sm">You haven&apos;t enrolled in any course yet.</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-3 pr-4">Item</th>
                  <th className="py-3 pr-4">Method</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {enrollments.map((item) => (
                  <tr key={item._id}>
                    <td className="py-3 pr-4 font-medium text-foreground">
                      {item.type === "tools_pass"
                        ? "Tools-Only Pass"
                        : item.courseId?.title || "Course"}
                    </td>
                    <td className="py-3 pr-4 capitalize text-muted-foreground">
                      {item.paymentMethod}
                    </td>
                    <td className="py-3 pr-4 text-foreground">
                      {item.currency === "BDT" ? `৳${item.amount}` : `$${item.amount}`}{" "}
                      {item.currency}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}