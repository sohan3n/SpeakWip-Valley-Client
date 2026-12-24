"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { apiRequest } from "@/lib/dashboardApi";
import { cn } from "@/lib/utils";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const tranId = searchParams.get("tran_id") || searchParams.get("tranId");

  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    sessionId ? "verifying" : "success"
  );
  const [message, setMessage] = useState(
    "Your payment has been confirmed and your access is now active."
  );

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    apiRequest<{ message?: string }>("/api/payments/stripe/verify", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (!active) return;
        setStatus("success");
        if (res.message) setMessage(res.message);
      })
      .catch((err) => {
        if (!active) return;
        setStatus("error");
        setMessage(err.message || "Could not verify payment session.");
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      {status === "verifying" && (
        <>
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <h1 className="mt-4 font-serif text-2xl font-semibold">
            Verifying your payment...
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please wait while we confirm this transaction with the server.
          </p>
        </>
      )}

      {status === "success" && (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold">
            Payment Successful
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{message}</p>
          {tranId && (
            <p className="mt-3 rounded-lg border border-border bg-muted px-3 py-1.5 font-mono text-xs text-muted-foreground">
              Transaction: {tranId}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/dashboard/student" className={buttonVariants({ variant: "default" })}>
              Go to Dashboard
            </Link>
            <Link href="/courses" className={buttonVariants({ variant: "outline" })}>
              Browse Courses
            </Link>
          </div>
        </>
      )}

      {status === "error" && (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
            <AlertTriangle className="h-9 w-9" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold">
            Verification Pending
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{message}</p>
          <Link
            href="/dashboard/student"
            className={cn(buttonVariants({ variant: "default" }), "mt-6")}
          >
            Check Dashboard
          </Link>
        </>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}