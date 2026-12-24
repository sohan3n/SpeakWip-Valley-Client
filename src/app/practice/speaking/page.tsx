"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/providers/AuthProvider";
import ToolsLockedGate from "@/components/shared/ToolsLockedGate";
import SpeakingTutorWidget from "@/components/speaking/SpeakingTutorWidget";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function SpeakingFullContent() {
  const { user } = useAuth();
  const hasAccess =
    Boolean(user?.hasToolsAccess) ||
    user?.role === "admin" ||
    user?.role === "instructor";

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
            AI Speaking Studio
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Select one or more CEFR levels, speak with your microphone, and listen to
            British RP replies.
          </p>
        </div>
        <Link
          href="/practice"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          All Tools
        </Link>
      </div>

      {hasAccess ? (
        <SpeakingTutorWidget fullView />
      ) : (
        <ToolsLockedGate onUnlocked={() => window.location.reload()} />
      )}
    </div>
  );
}

export default function SpeakingPage() {
  return (
    <ProtectedRoute>
      <SpeakingFullContent />
    </ProtectedRoute>
  );
}