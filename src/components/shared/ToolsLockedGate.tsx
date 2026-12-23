"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Sparkles, KeyRound, BookOpen, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/dashboardApi";
import { cn } from "@/lib/utils";

interface ToolsLockedGateProps {
  title?: string;
  description?: string;
  onUnlocked?: () => void;
}

export default function ToolsLockedGate({
  title = "Unlock Speakwip Valley Practice Studio",
  description = "Get full access to AI Speaking, Reading Studio, Writing Evaluator, and Smart Flashcards using any of the 3 options below.",
  onUnlocked,
}: ToolsLockedGateProps) {
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      toast.error("Please enter your cohort access code.");
      return;
    }
    try {
      setSubmitting(true);
      await apiRequest("/api/access-codes/redeem", {
        method: "POST",
        body: JSON.stringify({ code: trimmed }),
      });
      toast.success("Cohort code redeemed! Practice tools unlocked.");
      setCode("");
      if (onUnlocked) {
        onUnlocked();
      } else {
        window.location.reload();
      }
    } catch (err: any) {
      toast.error(err.message || "Invalid or expired access code.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-6 sm:p-10 shadow-sm">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
          {title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="flex flex-col rounded-xl border border-border bg-background p-5">
          <BookOpen className="h-6 w-6 text-primary" />
          <h3 className="mt-3 font-semibold text-foreground">Enroll in a Course</h3>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            Join an offline Speakwip Valley batch and unlock all practice tools automatically.
          </p>
          <Link
            href="/courses"
            className={cn(buttonVariants({ variant: "outline" }), "mt-4 w-full")}
          >
            Browse Courses
          </Link>
        </div>

        <div className="flex flex-col rounded-xl border-2 border-primary bg-primary/5 p-5">
          <Sparkles className="h-6 w-6 text-primary" />
          <h3 className="mt-3 font-semibold text-foreground">Tools-Only Pass</h3>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            Instant access to all 4-skills and AI practice tools for ৳499 BDT or $5 USD.
          </p>
          <Link
            href="/checkout/tools-pass"
            className={cn(buttonVariants({ variant: "default" }), "mt-4 w-full")}
          >
            Get Tools Pass
          </Link>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-background p-5">
          <KeyRound className="h-6 w-6 text-primary" />
          <h3 className="mt-3 font-semibold text-foreground">Offline Cohort Code</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Already studying in our Hathazari batch? Enter your instructor&apos;s code.
          </p>
          <form onSubmit={handleRedeem} className="mt-4 flex flex-col gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. SWV-2026-BATCH1"
              className="uppercase"
            />
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Redeem Code
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}