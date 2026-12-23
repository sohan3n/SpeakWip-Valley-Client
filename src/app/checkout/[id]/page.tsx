"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Loader2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiRequest } from "@/lib/dashboardApi";
import type { CourseItem } from "@/types/phase4";
import { cn } from "@/lib/utils";

function CheckoutContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id || "";
  const isToolsPass = id === "tools-pass";

  const [course, setCourse] = useState<CourseItem | null>(null);
  const [loading, setLoading] = useState(!isToolsPass);
  const [payingWith, setPayingWith] = useState<"sslcommerz" | "stripe" | null>(null);

  useEffect(() => {
    if (isToolsPass || !id) return;
    let active = true;
    setLoading(true);
    apiRequest<{ course?: CourseItem; data?: CourseItem }>(`/api/courses/${id}`)
      .then((res) => {
        if (!active) return;
        setCourse(res.course || res.data || (res as unknown as CourseItem));
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err.message || "Could not load course details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isToolsPass]);

  const startPayment = async (provider: "sslcommerz" | "stripe") => {
    try {
      setPayingWith(provider);
      const endpoint =
        provider === "stripe"
          ? "/api/payments/stripe/checkout"
          : "/api/payments/sslcommerz/init";

      const payload = isToolsPass
        ? { type: "tools_pass" }
        : { type: "course", courseId: id };

      const res = await apiRequest<{ url?: string; gatewayUrl?: string }>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const redirectUrl = res.url || res.gatewayUrl;
      if (!redirectUrl) {
        throw new Error("Payment gateway did not return a checkout URL.");
      }
      window.location.href = redirectUrl;
    } catch (err: any) {
      toast.error(err.message || "Unable to initiate payment.");
      setPayingWith(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isToolsPass && !course) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold">Course not found</h1>
        <p className="mt-2 text-muted-foreground">
          This course may have been removed or unpublished.
        </p>
        <Link
          href="/courses"
          className={cn(buttonVariants({ variant: "default" }), "mt-6")}
        >
          Back to Courses
        </Link>
      </div>
    );
  }

  const title = isToolsPass ? "Speakwip Valley Tools-Only Pass" : course!.title;
  const priceBdt = isToolsPass ? 499 : course!.feeBdt;
  const priceUsd = isToolsPass ? 5 : course!.feeUsd;
  const description = isToolsPass
    ? "Unlock AI Speaking Tutor, Reading Studio (Select-to-Translate), Writing Evaluator, and Smart Flashcards."
    : course!.description;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="grid gap-6 md:grid-cols-5">
        <div className="md:col-span-3 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            {isToolsPass ? "Digital Access Pass" : course!.category}
          </div>
          <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-semibold text-foreground">
            {title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {description}
          </p>

          <div className="mt-6 rounded-xl border border-border bg-background p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Local Payment (BDT)</span>
              <span className="font-semibold text-foreground">৳{priceBdt} BDT</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">International Payment (USD)</span>
              <span className="font-semibold text-foreground">${priceUsd} USD</span>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>
              All payments are verified strictly on the server via SSLCommerz Sandbox or
              Stripe Test Mode before unlocking enrollments or practice tools.
            </p>
          </div>
        </div>

        <div className="md:col-span-2 flex flex-col justify-between rounded-2xl border border-border bg-card p-6">
          <div>
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Choose Payment Method
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Select your preferred sandbox gateway to complete checkout.
            </p>

            <div className="mt-6 space-y-3">
              <Button
                className="w-full h-12 justify-between"
                disabled={payingWith !== null}
                onClick={() => startPayment("sslcommerz")}
              >
                <span className="flex items-center gap-2">
                  {payingWith === "sslcommerz" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Wallet className="h-4 w-4" />
                  )}
                  Pay with SSLCommerz
                </span>
                <span className="font-semibold">৳{priceBdt}</span>
              </Button>

              <Button
                variant="outline"
                className="w-full h-12 justify-between"
                disabled={payingWith !== null}
                onClick={() => startPayment("stripe")}
              >
                <span className="flex items-center gap-2">
                  {payingWith === "stripe" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4" />
                  )}
                  Pay with Stripe
                </span>
                <span className="font-semibold">${priceUsd}</span>
              </Button>
            </div>
          </div>

          <Link
            href="/dashboard/student"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "mt-6 w-full text-muted-foreground"
            )}
          >
            Have a cohort code? Redeem in Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}