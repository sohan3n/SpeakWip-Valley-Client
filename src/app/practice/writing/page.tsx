"use client";

import { useCallback, useEffect, useState } from "react";
import { PenLine, Sparkles, Loader2, Trash2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/providers/AuthProvider";
import ToolsLockedGate from "@/components/shared/ToolsLockedGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/dashboardApi";
import { cn } from "@/lib/utils";

type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

interface Correction {
  original: string;
  corrected: string;
  reason: string;
}

interface WritingEntryItem {
  _id: string;
  prompt: string;
  text: string;
  level: CefrLevel;
  overallScore: number;
  grammarScore: number;
  vocabularyScore: number;
  coherenceScore: number;
  feedbackSummary: string;
  corrections: Correction[];
  improvedVersion: string;
}

function WritingStudioContent() {
  const { user } = useAuth();
  const hasAccess =
    Boolean(user?.hasToolsAccess) ||
    user?.role === "admin" ||
    user?.role === "instructor";

  const [entries, setEntries] = useState<WritingEntryItem[]>([]);
  const [selected, setSelected] = useState<WritingEntryItem | null>(null);
  const [prompt, setPrompt] = useState("");
  const [text, setText] = useState("");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);

  const loadEntries = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ entries: WritingEntryItem[] }>("/api/writing");
      setEntries(res.entries || []);
    } catch (err: any) {
      toast.error(err.message || "Could not load writing history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasAccess) loadEntries();
  }, [hasAccess, loadEntries]);

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <ToolsLockedGate onUnlocked={() => window.location.reload()} />
      </div>
    );
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 15) {
      toast.error("Please write at least a couple of sentences first.");
      return;
    }
    try {
      setEvaluating(true);
      const res = await apiRequest<{ entry: WritingEntryItem }>(
        "/api/writing/evaluate",
        {
          method: "POST",
          body: JSON.stringify({ prompt: prompt.trim(), text: text.trim(), level }),
        }
      );
      toast.success(`Evaluated! Score: ${res.entry.overallScore}/100`);
      setEntries((prev) => [res.entry, ...prev]);
      setSelected(res.entry);
    } catch (err: any) {
      toast.error(err.message || "Evaluation failed.");
    } finally {
      setEvaluating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/writing/${id}`, { method: "DELETE" });
      toast.success("Entry deleted.");
      setEntries((prev) => prev.filter((e) => e._id !== id));
      if (selected?._id === id) setSelected(null);
    } catch (err: any) {
      toast.error(err.message || "Could not delete entry.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Writing Evaluator
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Write a paragraph and receive structured grammar, vocabulary, and coherence
          feedback with an improved sample.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-8">
          <form
            onSubmit={handleEvaluate}
            className="space-y-4 rounded-2xl border border-border bg-card p-6"
          >
            <div className="space-y-1.5">
              <Label htmlFor="writing-prompt">Topic / Prompt (optional)</Label>
              <Input
                id="writing-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Why learning spoken English matters for my future"
                disabled={evaluating}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Target CEFR Level</Label>
              <div className="flex flex-wrap gap-1.5">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium",
                      level === lvl
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="writing-text">Your Writing</Label>
                <span className="text-xs text-muted-foreground">{wordCount} words</span>
              </div>
              <textarea
                id="writing-text"
                rows={7}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your paragraph or short essay here..."
                className="w-full rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"
                disabled={evaluating}
              />
            </div>

            <Button type="submit" disabled={evaluating}>
              {evaluating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {evaluating ? "Evaluating..." : "Evaluate Writing"}
            </Button>
          </form>

          {selected && (
            <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  { label: "Overall", val: selected.overallScore },
                  { label: "Grammar", val: selected.grammarScore },
                  { label: "Vocabulary", val: selected.vocabularyScore },
                  { label: "Coherence", val: selected.coherenceScore },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-border bg-background p-3.5 text-center"
                  >
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="mt-1 text-2xl font-semibold text-primary">{s.val}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Feedback Summary
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                  {selected.feedbackSummary}
                </p>
              </div>

              {selected.corrections.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-sm font-semibold text-foreground">Key Corrections</p>
                  {selected.corrections.map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border bg-background p-3.5 text-sm"
                    >
                      <p>
                        <span className="line-through text-red-500">{c.original}</span>{" "}
                        <span className="mx-1 text-muted-foreground">→</span>{" "}
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          {c.corrected}
                        </span>
                      </p>
                      {c.reason && (
                        <p className="mt-1 text-xs text-muted-foreground">{c.reason}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {selected.improvedVersion && (
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Improved Version ({selected.level})
                  </div>
                  <p className="mt-2 font-serif text-sm sm:text-base leading-relaxed text-foreground">
                    {selected.improvedVersion}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        <aside className="space-y-3 lg:col-span-4">
          <h2 className="font-serif text-lg font-semibold text-foreground">
            Saved History
          </h2>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              <PenLine className="mx-auto mb-2 h-6 w-6 opacity-50" />
              Your evaluated essays will appear here.
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry._id}
                onClick={() => setSelected(entry)}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-colors",
                  selected?._id === entry._id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:bg-muted/50"
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {entry.prompt || entry.text.slice(0, 40)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {entry.level} · Score {entry.overallScore}/100
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(entry._id);
                  }}
                  className="rounded p-1 text-muted-foreground hover:text-red-500"
                  aria-label="Delete entry"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </aside>
      </div>
    </div>
  );
}

export default function WritingPage() {
  return (
    <ProtectedRoute>
      <WritingStudioContent />
    </ProtectedRoute>
  );
}