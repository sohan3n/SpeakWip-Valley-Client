"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Verifying your email..." : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    apiFetch<{ success: boolean; message: string }>(
      `/api/auth/verify-email/${encodeURIComponent(token)}`
    )
      .then((data) => {
        if (!active) return;
        setStatus("success");
        setMessage(data.message || "Email verified successfully!");
        refreshUser();
      })
      .catch((error) => {
        if (!active) return;
        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "Verification link is invalid or expired."
        );
      });

    return () => {
      active = false;
    };
  }, [token, refreshUser]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
            {status === "loading" && (
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            )}
            {status === "success" && (
              <CheckCircle2 className="h-6 w-6 text-primary" />
            )}
            {status === "error" && (
              <XCircle className="h-6 w-6 text-destructive" />
            )}
          </div>
          <CardTitle className="font-serif text-2xl">
            {status === "loading"
              ? "Verifying..."
              : status === "success"
                ? "Email Verified"
                : "Verification Failed"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{message}</p>
          <Link
            href="/login"
            className={buttonVariants({ className: "w-full" })}
          >
            Continue to Sign In
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}