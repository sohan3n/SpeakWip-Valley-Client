"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Play,
  Pause,
  Square,
  Sparkles,
  Trash2,
  Loader2,
  Languages,
  CheckCircle2,
  XCircle,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/providers/AuthProvider";
import ToolsLockedGate from "@/components/shared/ToolsLockedGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/dashboardApi";
import type { CefrLevel, QuizGradeResult, StoryItem } from "@/types/story";
import { cn } from "@/lib/utils";

const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const SPEEDS = [0.75, 1, 1.25] as const;

interface SelectionPopoverState {
  text: string;
  context: string;
  x: number;
  y: number;
  loading: boolean;
  bangla: string;
  note: string;
}

function StoriesStudioContent() {
  const { user } = useAuth();
  const hasAccess =
    Boolean(user?.hasToolsAccess) ||
    user?.role === "admin" ||
    user?.role === "instructor";

  const [stories, setStories] = useState<StoryItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<CefrLevel>("B1");

  // Audio player state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState<number>(1);

  // Quiz state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<QuizGradeResult | null>(null);
  const [grading, setGrading] = useState(false);

  // Select-to-Translate popover state
  const [popover, setPopover] = useState<SelectionPopoverState | null>(null);
  const readerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const activeStory = stories.find((s) => s._id === selectedId) || null;

  const stopAudio = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  const loadStories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ stories: StoryItem[] }>("/api/stories");
      const list = res.stories || [];
      setStories(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0]._id);
      }
    } catch (err: any) {
      toast.error(err.message || "Could not load stories.");
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    if (hasAccess) loadStories();
  }, [hasAccess, loadStories]);

  // Stop speech when leaving page or switching story
  useEffect(() => {
    stopAudio();
    setAnswers({});
    setQuizResult(null);
    setPopover(null);
  }, [selectedId, stopAudio]);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  // Dismiss Select-to-Translate popover immediately when clicking outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (!popover) return;
      const target = e.target as Node;
      if (popoverRef.current?.contains(target)) return;
      const sel = window.getSelection()?.toString().trim() || "";
      if (!sel || !readerRef.current?.contains(target)) {
        setPopover(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [popover]);

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <ToolsLockedGate onUnlocked={() => window.location.reload()} />
      </div>
    );
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast.error("Enter a topic to generate a story.");
      return;
    }
    try {
      setGenerating(true);
      const res = await apiRequest<{ story: StoryItem }>("/api/stories/generate", {
        method: "POST",
        body: JSON.stringify({ topic: topic.trim(), level }),
      });
      toast.success("Story ready!");
      setTopic("");
      setStories((prev) => [res.story, ...prev]);
      setSelectedId(res.story._id);
    } catch (err: any) {
      toast.error(err.message || "Could not generate story.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/stories/${id}`, { method: "DELETE" });
      toast.success("Story deleted.");
      const next = stories.filter((s) => s._id !== id);
      setStories(next);
      setSelectedId(next[0]?._id || "");
    } catch (err: any) {
      toast.error(err.message || "Could not delete story.");
    }
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      return;
    }
    const text = selection.toString().trim();
    if (!text || text.length < 2 || !readerRef.current) return;

    const range = selection.getRangeAt(0);
    if (!readerRef.current.contains(range.commonAncestorContainer)) return;

    const rect = range.getBoundingClientRect();
    const context = (range.startContainer.textContent || "").slice(0, 300);

    setPopover({
      text: text.slice(0, 120),
      context,
      x: Math.min(window.innerWidth - 280, Math.max(12, rect.left + rect.width / 2 - 130)),
      y: Math.max(12, rect.top + window.scrollY - 56),
      loading: false,
      bangla: "",
      note: "",
    });
  };

  const handleTranslatePopover = async () => {
    if (!popover) return;
    try {
      setPopover((prev) => (prev ? { ...prev, loading: true } : null));
      const res = await apiRequest<{ bangla: string; note?: string }>(
        "/api/stories/translate-selection",
        {
          method: "POST",
          body: JSON.stringify({ text: popover.text, context: popover.context }),
        }
      );
      setPopover((prev) =>
        prev
          ? {
              ...prev,
              loading: false,
              bangla: res.bangla || "Translation unavailable.",
              note: res.note || "",
            }
          : null
      );
    } catch (err: any) {
      toast.error(err.message || "Translation failed.");
      setPopover((prev) => (prev ? { ...prev, loading: false } : null));
    }
  };

  const handlePlayAudio = () => {
    if (!activeStory || typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Speech playback is not supported in this browser.");
      return;
    }

    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    window.speechSynthesis.cancel();
    const fullText = [activeStory.title, ...activeStory.paragraphs].join(". ");
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = "en-GB";
    utterance.rate = speed;

    const voices = window.speechSynthesis.getVoices();
    const ukVoice =
      voices.find((v) => v.lang === "en-GB") ||
      voices.find((v) => v.lang.startsWith("en-GB")) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (ukVoice) utterance.voice = ukVoice;

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const handleSubmitQuiz = async () => {
    if (!activeStory) return;
    const ordered = activeStory.quiz.map((_, i) =>
      typeof answers[i] === "number" ? answers[i] : -1
    );
    try {
      setGrading(true);
      const res = await apiRequest<QuizGradeResult>(
        `/api/stories/${activeStory._id}/quiz`,
        {
          method: "POST",
          body: JSON.stringify({ answers: ordered }),
        }
      );
      setQuizResult(res);
      setStories((prev) =>
        prev.map((s) =>
          s._id === activeStory._id
            ? { ...s, bestScore: res.bestScore, attempts: s.attempts + 1 }
            : s
        )
      );
      toast.success(`Quiz scored: ${res.score}%`);
    } catch (err: any) {
      toast.error(err.message || "Could not grade quiz.");
    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Reading &amp; Listening Studio
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Highlight any word or phrase inside a story to translate it into Bangla. Click
          anywhere outside to dismiss.
        </p>
      </div>

      {/* Floating Select-to-Translate Popover */}
      {popover && (
        <div
          ref={popoverRef}
          style={{ top: popover.y, left: popover.x }}
          className="absolute z-50 w-64 rounded-xl border border-border bg-card p-3 shadow-lg"
        >
          {!popover.bangla ? (
            <Button
              size="sm"
              className="w-full"
              onClick={handleTranslatePopover}
              disabled={popover.loading}
            >
              {popover.loading ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Languages className="mr-1.5 h-3.5 w-3.5" />
              )}
              {popover.loading ? "Translating..." : "Translate Selection"}
            </Button>
          ) : (
            <div className="space-y-1">
              <p className="text-[11px] font-medium text-muted-foreground truncate">
                {popover.text}
              </p>
              <p className="text-base font-semibold text-primary">{popover.bangla}</p>
              {popover.note && (
                <p className="text-[11px] text-muted-foreground">{popover.note}</p>
              )}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar: Generate & Story List */}
        <aside className="space-y-4 lg:col-span-4">
          <form
            onSubmit={handleGenerate}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              Generate New Story
            </div>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. A morning in Hathazari market"
              disabled={generating}
            />
            <div className="flex flex-wrap gap-1.5">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                    level === lvl
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <Button type="submit" className="w-full" disabled={generating}>
              {generating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {generating ? "Writing Story..." : "Generate Story"}
            </Button>
          </form>

          <div className="space-y-2">
            {loading ? (
              <div className="flex justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            ) : stories.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                <BookOpen className="mx-auto mb-2 h-6 w-6 opacity-50" />
                Generate your first AI story above.
              </div>
            ) : (
              stories.map((story) => (
                <div
                  key={story._id}
                  onClick={() => setSelectedId(story._id)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-colors",
                    selectedId === story._id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-muted/50"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {story.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {story.level}
                      {story.bestScore !== null ? ` · Best ${story.bestScore}%` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(story._id);
                    }}
                    className="rounded p-1 text-muted-foreground hover:text-red-500"
                    aria-label="Delete story"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Main Reader & Quiz */}
        <section className="space-y-6 lg:col-span-8">
          {!activeStory ? (
            <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-center text-muted-foreground">
              <BookOpen className="mb-3 h-10 w-10 opacity-40" />
              <p className="text-sm">Select or generate a story to start reading.</p>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      CEFR {activeStory.level}
                    </span>
                    <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-foreground">
                      {activeStory.title}
                    </h2>
                  </div>

                  {/* British en-GB Listening Player */}
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
                    <Volume2 className="h-4 w-4 text-primary" />
                    <Button size="sm" variant="ghost" onClick={handlePlayAudio}>
                      {isSpeaking && !isPaused ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                    {isSpeaking && (
                      <Button size="sm" variant="ghost" onClick={stopAudio}>
                        <Square className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <div className="flex gap-1 border-l border-border pl-2">
                      {SPEEDS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setSpeed(s);
                            if (isSpeaking) stopAudio();
                          }}
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[11px] font-medium",
                            speed === s
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Story Body — Select-to-Translate ONLY */}
                <div
                  ref={readerRef}
                  onMouseUp={handleTextSelection}
                  className="mt-6 space-y-4 font-serif text-base sm:text-lg leading-relaxed text-foreground selection:bg-amber-200 selection:text-stone-900 dark:selection:bg-amber-500/40 dark:selection:text-white"
                >
                  {activeStory.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>

              {/* Comprehension Quiz */}
              {activeStory.quiz.length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                  <h3 className="font-serif text-xl font-semibold text-foreground">
                    Comprehension Quiz
                  </h3>
                  {activeStory.quiz.map((q, qIdx) => {
                    const graded = quizResult?.results.find(
                      (r) => r.questionIndex === qIdx
                    );
                    return (
                      <div key={qIdx} className="space-y-2.5">
                        <p className="text-sm font-medium text-foreground">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, oIdx) => {
                            const selected = answers[qIdx] === oIdx;
                            const isCorrectOpt = graded?.correctIndex === oIdx;
                            const isWrongSelected =
                              graded && selected && !graded.isCorrect;

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={Boolean(quizResult)}
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                }
                                className={cn(
                                  "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                                  !graded && selected
                                    ? "border-primary bg-primary/10 text-foreground"
                                    : "border-border bg-background text-foreground hover:bg-muted/50",
                                  graded &&
                                    isCorrectOpt &&
                                    "border-emerald-500 bg-emerald-500/10",
                                  graded &&
                                    isWrongSelected &&
                                    "border-red-500 bg-red-500/10"
                                )}
                              >
                                <span>{opt}</span>
                                {graded && isCorrectOpt && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                )}
                                {graded && isWrongSelected && (
                                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {graded?.explanation && (
                          <p className="text-xs text-muted-foreground">
                            {graded.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    {quizResult ? (
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-foreground">
                          Score: {quizResult.correctCount}/{quizResult.total} (
                          {quizResult.score}%)
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setAnswers({});
                            setQuizResult(null);
                          }}
                        >
                          Retake
                        </Button>
                      </div>
                    ) : (
                      <Button onClick={handleSubmitQuiz} disabled={grading}>
                        {grading ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        Submit Quiz
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function StoriesPage() {
  return (
    <ProtectedRoute>
      <StoriesStudioContent />
    </ProtectedRoute>
  );
}