"use client";

import Link from "next/link";
import {
  Layers,
  BookOpen,
  PenLine,
  Mic,
  ArrowRight,
  Lock,
  Unlock,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import ToolsLockedGate from "@/components/shared/ToolsLockedGate";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TOOLS = [
  {
    title: "Smart Flashcards",
    description:
      "Quizlet-style decks from manual words, pasted lists, or textbook photos with UK audio fallback and Bangla meanings.",
    href: "/practice/flashcards",
    icon: Layers,
    badge: "Vocabulary",
  },
  {
    title: "Reading & Listening Studio",
    description:
      "CEFR-graded stories with Select-to-Translate Bangla popovers, comprehension quizzes, and British en-GB audio playback.",
    href: "/practice/stories",
    icon: BookOpen,
    badge: "Reading & Audio",
  },
  {
    title: "Writing Evaluator",
    description:
      "Submit paragraphs for instant grammar, vocabulary, and coherence scores with inline corrections and an improved version.",
    href: "/practice/writing",
    icon: PenLine,
    badge: "Writing",
  },
  {
    title: "AI Speaking Tutor",
    description:
      "Practice spoken English with multi-select A1–C2 CEFR levels, browser microphone input, and British read-aloud replies.",
    href: "/practice/speaking",
    icon: Mic,
    badge: "Speaking",
  },
];

export default function PracticeHubPage() {
  const { user } = useAuth();
  const hasAccess =
    Boolean(user?.hasToolsAccess) ||
    user?.role === "admin" ||
    user?.role === "instructor";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Practice Studio
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground">
            Choose any of the four AI-powered practice tools designed for Speakwip Valley
            learners.
          </p>
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
            hasAccess
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
          )}
        >
          {hasAccess ? (
            <>
              <Unlock className="h-3.5 w-3.5" />
              All Tools Unlocked
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" />
              Locked
            </>
          )}
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <div
              key={tool.href}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {tool.badge}
                </span>
              </div>

              <h2 className="mt-4 font-serif text-xl font-semibold text-foreground">
                {tool.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {tool.description}
              </p>

              <Link
                href={tool.href}
                className={cn(
                  buttonVariants({ variant: hasAccess ? "default" : "outline" }),
                  "mt-5 w-full justify-between"
                )}
              >
                <span>{hasAccess ? "Open Studio" : "Preview / Unlock"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>

      {!hasAccess && (
        <div className="mt-10">
          <ToolsLockedGate onUnlocked={() => window.location.reload()} />
        </div>
      )}
    </div>
  );
}