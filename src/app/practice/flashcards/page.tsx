"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Volume2,
  Star,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Upload,
  Loader2,
  CheckCircle2,
  RefreshCw,
  Layers,
  ClipboardPaste,
} from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/providers/AuthProvider";
import ToolsLockedGate from "@/components/shared/ToolsLockedGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/dashboardApi";
import { playWordAudio } from "@/lib/audio";
import type { DeckItem, FlashcardItem } from "@/types/flashcard";
import { cn } from "@/lib/utils";

function FlashcardsStudioContent() {
  const { user } = useAuth();
  const hasAccess =
    Boolean(user?.hasToolsAccess) ||
    user?.role === "admin" ||
    user?.role === "instructor";

  const [decks, setDecks] = useState<DeckItem[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState<string>("");
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [loadingDecks, setLoadingDecks] = useState(true);
  const [loadingCards, setLoadingCards] = useState(false);
  const [adding, setAdding] = useState(false);

  const [newDeckTitle, setNewDeckTitle] = useState("");
  const [addMode, setAddMode] = useState<"manual" | "paste" | "photo">("manual");
  const [manualWord, setManualWord] = useState("");
  const [pasteText, setPasteText] = useState("");

  const loadDecks = useCallback(async () => {
    try {
      setLoadingDecks(true);
      const res = await apiRequest<{ decks: DeckItem[] }>("/api/flashcards/decks");
      const list = res.decks || [];
      setDecks(list);
      if (list.length > 0 && !selectedDeckId) {
        setSelectedDeckId(list[0]._id);
      }
    } catch (err: any) {
      toast.error(err.message || "Could not load decks.");
    } finally {
      setLoadingDecks(false);
    }
  }, [selectedDeckId]);

  const loadCards = useCallback(async (deckId: string, favOnly: boolean) => {
    if (!deckId) {
      setCards([]);
      return;
    }
    try {
      setLoadingCards(true);
      const res = await apiRequest<{ cards: FlashcardItem[] }>(
        `/api/flashcards/decks/${deckId}/cards?favoritesOnly=${favOnly}`
      );
      setCards(res.cards || []);
      setCurrentIndex(0);
      setFlipped(false);
    } catch (err: any) {
      toast.error(err.message || "Could not load flashcards.");
    } finally {
      setLoadingCards(false);
    }
  }, []);

  useEffect(() => {
    if (hasAccess) loadDecks();
  }, [hasAccess, loadDecks]);

  useEffect(() => {
    if (hasAccess && selectedDeckId) {
      loadCards(selectedDeckId, favoritesOnly);
    }
  }, [hasAccess, selectedDeckId, favoritesOnly, loadCards]);

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <ToolsLockedGate onUnlocked={() => window.location.reload()} />
      </div>
    );
  }

  const activeCard = cards[currentIndex] || null;
  const knownCount = cards.filter((c) => c.masteryStatus === "known").length;
  const progressPct = cards.length ? Math.round((knownCount / cards.length) * 100) : 0;

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckTitle.trim()) return;
    try {
      const res = await apiRequest<{ deck: DeckItem }>("/api/flashcards/decks", {
        method: "POST",
        body: JSON.stringify({ title: newDeckTitle.trim() }),
      });
      toast.success("Deck created!");
      setNewDeckTitle("");
      setDecks((prev) => [res.deck, ...prev]);
      setSelectedDeckId(res.deck._id);
    } catch (err: any) {
      toast.error(err.message || "Could not create deck.");
    }
  };

  const handleDeleteDeck = async (id: string) => {
    try {
      await apiRequest(`/api/flashcards/decks/${id}`, { method: "DELETE" });
      toast.success("Deck deleted.");
      const next = decks.filter((d) => d._id !== id);
      setDecks(next);
      setSelectedDeckId(next[0]?._id || "");
    } catch (err: any) {
      toast.error(err.message || "Could not delete deck.");
    }
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeckId || !manualWord.trim()) return;
    try {
      setAdding(true);
      await apiRequest(`/api/flashcards/decks/${selectedDeckId}/cards/manual`, {
        method: "POST",
        body: JSON.stringify({ word: manualWord.trim() }),
      });
      toast.success("Flashcard added with Bangla meaning & audio!");
      setManualWord("");
      await loadCards(selectedDeckId, favoritesOnly);
      loadDecks();
    } catch (err: any) {
      toast.error(err.message || "Could not add flashcard.");
    } finally {
      setAdding(false);
    }
  };

  const handleAddPaste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeckId || !pasteText.trim()) return;
    try {
      setAdding(true);
      const res = await apiRequest<{ count: number }>(
        `/api/flashcards/decks/${selectedDeckId}/cards/paste`,
        {
          method: "POST",
          body: JSON.stringify({ text: pasteText }),
        }
      );
      toast.success(`Added ${res.count} flashcards!`);
      setPasteText("");
      await loadCards(selectedDeckId, favoritesOnly);
      loadDecks();
    } catch (err: any) {
      toast.error(err.message || "Could not import words.");
    } finally {
      setAdding(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDeckId) return;
    try {
      setAdding(true);
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiRequest<{ count: number }>(
        `/api/flashcards/decks/${selectedDeckId}/cards/photo`,
        { method: "POST", body: formData }
      );
      toast.success(`Scanned photo & created ${res.count} flashcards!`);
      await loadCards(selectedDeckId, favoritesOnly);
      loadDecks();
    } catch (err: any) {
      toast.error(err.message || "Photo OCR failed.");
    } finally {
      setAdding(false);
      e.target.value = "";
    }
  };

  const handleFavorite = async (card: FlashcardItem) => {
    try {
      const res = await apiRequest<{ card: FlashcardItem }>(
        `/api/flashcards/cards/${card._id}/favorite`,
        { method: "PATCH" }
      );
      setCards((prev) =>
        prev.map((c) => (c._id === card._id ? res.card : c))
      );
    } catch (err: any) {
      toast.error(err.message || "Could not update favorite.");
    }
  };

  const handleMastery = async (card: FlashcardItem, status: "learning" | "known") => {
    try {
      const res = await apiRequest<{ card: FlashcardItem }>(
        `/api/flashcards/cards/${card._id}/mastery`,
        {
          method: "PATCH",
          body: JSON.stringify({ masteryStatus: status }),
        }
      );
      setCards((prev) =>
        prev.map((c) => (c._id === card._id ? res.card : c))
      );
      setFlipped(false);
      if (currentIndex < cards.length - 1) {
        setCurrentIndex((i) => i + 1);
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update progress.");
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    try {
      await apiRequest(`/api/flashcards/cards/${cardId}`, { method: "DELETE" });
      toast.success("Card deleted.");
      const next = cards.filter((c) => c._id !== cardId);
      setCards(next);
      setCurrentIndex((i) => Math.max(0, Math.min(i, next.length - 1)));
      setFlipped(false);
      loadDecks();
    } catch (err: any) {
      toast.error(err.message || "Could not delete card.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            Smart Flashcards
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quizlet-style decks with British RP audio fallback and Bangla meanings cached
            in MongoDB.
          </p>
        </div>
        <Button
          variant={favoritesOnly ? "default" : "outline"}
          size="sm"
          onClick={() => setFavoritesOnly((v) => !v)}
        >
          <Star
            className={cn(
              "mr-1.5 h-4 w-4",
              favoritesOnly ? "fill-amber-300 text-amber-300" : "text-amber-500"
            )}
          />
          {favoritesOnly ? "Showing Favorites" : "Favorites Only"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Decks Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <form
            onSubmit={handleCreateDeck}
            className="flex gap-2 rounded-xl border border-border bg-card p-3"
          >
            <Input
              value={newDeckTitle}
              onChange={(e) => setNewDeckTitle(e.target.value)}
              placeholder="New deck name..."
            />
            <Button type="submit" size="icon" aria-label="Create deck">
              <Plus className="h-4 w-4" />
            </Button>
          </form>

          <div className="space-y-2">
            {loadingDecks ? (
              <div className="flex justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            ) : decks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                <Layers className="mx-auto mb-2 h-6 w-6 opacity-60" />
                Create your first deck to start learning.
              </div>
            ) : (
              decks.map((deck) => (
                <div
                  key={deck._id}
                  onClick={() => setSelectedDeckId(deck._id)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-colors",
                    selectedDeckId === deck._id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-muted/50"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{deck.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {deck.cardCount} card{deck.cardCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDeck(deck._id);
                    }}
                    className="rounded p-1 text-muted-foreground hover:text-red-500"
                    aria-label="Delete deck"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {selectedDeckId && (
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant={addMode === "manual" ? "default" : "outline"}
                  onClick={() => setAddMode("manual")}
                  className="flex-1 text-xs"
                >
                  Word
                </Button>
                <Button
                  size="sm"
                  variant={addMode === "paste" ? "default" : "outline"}
                  onClick={() => setAddMode("paste")}
                  className="flex-1 text-xs"
                >
                  <ClipboardPaste className="mr-1 h-3.5 w-3.5" />
                  Paste
                </Button>
                <Button
                  size="sm"
                  variant={addMode === "photo" ? "default" : "outline"}
                  onClick={() => setAddMode("photo")}
                  className="flex-1 text-xs"
                >
                  <Upload className="mr-1 h-3.5 w-3.5" />
                  Photo
                </Button>
              </div>

              {addMode === "manual" && (
                <form onSubmit={handleAddManual} className="flex gap-2">
                  <Input
                    value={manualWord}
                    onChange={(e) => setManualWord(e.target.value)}
                    placeholder="e.g. confident"
                    disabled={adding}
                  />
                  <Button type="submit" disabled={adding}>
                    {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
                  </Button>
                </form>
              )}

              {addMode === "paste" && (
                <form onSubmit={handleAddPaste} className="space-y-2">
                  <textarea
                    rows={3}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder="Paste words separated by commas or new lines (max 20)..."
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                    disabled={adding}
                  />
                  <Button type="submit" className="w-full" disabled={adding}>
                    {adding ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Generate Cards
                  </Button>
                </form>
              )}

              {addMode === "photo" && (
                <div>
                  <Label
                    htmlFor="ocr-upload"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background p-5 text-center text-xs text-muted-foreground hover:bg-muted/40"
                  >
                    {adding ? (
                      <Loader2 className="mb-1.5 h-5 w-5 animate-spin text-primary" />
                    ) : (
                      <Upload className="mb-1.5 h-5 w-5 text-primary" />
                    )}
                    <span>
                      {adding
                        ? "Scanning image with Gemini Vision..."
                        : "Upload textbook/notebook photo (JPG, PNG, WEBP)"}
                    </span>
                  </Label>
                  <input
                    id="ocr-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    disabled={adding}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          )}
        </aside>

        {/* Main Flip Card Stage */}
        <section className="lg:col-span-8">
          {loadingCards ? (
            <div className="flex h-80 items-center justify-center rounded-2xl border border-border bg-card">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !activeCard ? (
            <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-center text-muted-foreground">
              <Layers className="mb-3 h-10 w-10 opacity-40" />
              <p className="text-sm">
                {selectedDeckId
                  ? "No cards in this view yet. Add a word, paste a list, or upload a photo!"
                  : "Select or create a deck on the left to begin studying."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>
                    Card {currentIndex + 1} of {cards.length}
                  </span>
                  <span>
                    Mastered: {knownCount}/{cards.length} ({progressPct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Quizlet Flip Card */}
              <div
                onClick={() => setFlipped((f) => !f)}
                className="relative min-h-[300px] cursor-pointer select-none rounded-2xl border border-border bg-card p-6 sm:p-10 shadow-sm transition-transform hover:shadow-md flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-medium",
                      activeCard.masteryStatus === "known"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {activeCard.masteryStatus === "known" ? "Known" : "Studying"}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        playWordAudio({
                          word: activeCard.word,
                          audioUkUrl: activeCard.audioUkUrl,
                          audioFallbackUrl: activeCard.audioFallbackUrl,
                        });
                      }}
                      aria-label="Play pronunciation"
                    >
                      <Volume2 className="h-5 w-5 text-primary" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFavorite(activeCard);
                      }}
                      aria-label="Toggle favorite"
                    >
                      <Star
                        className={cn(
                          "h-5 w-5",
                          activeCard.isFavorite
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground"
                        )}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCard(activeCard._id);
                      }}
                      aria-label="Delete card"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                    </Button>
                  </div>
                </div>

                {!flipped ? (
                  <div className="py-10 text-center">
                    <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground">
                      {activeCard.word}
                    </h2>
                    {activeCard.ipa && (
                      <p className="mt-3 font-mono text-base text-muted-foreground">
                        {activeCard.ipa}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 py-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">
                        English Meaning
                      </p>
                      <p className="mt-1 text-lg font-medium text-foreground">
                        {activeCard.englishMeaning}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">
                        Bangla Meaning
                      </p>
                      <p className="mt-1 text-xl font-semibold text-primary">
                        {activeCard.banglaMeaning}
                      </p>
                    </div>
                    {activeCard.exampleSentence && (
                      <div className="rounded-xl border border-border bg-background p-4">
                        <p className="text-sm font-medium text-foreground">
                          {activeCard.exampleSentence}
                        </p>
                        {activeCard.exampleBangla && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {activeCard.exampleBangla}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <RotateCw className="h-3.5 w-3.5" />
                  Click card to {flipped ? "see word" : "reveal meaning"}
                </div>
              </div>

              {/* Navigation & Mastery Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentIndex === 0}
                    onClick={() => {
                      setCurrentIndex((i) => Math.max(0, i - 1));
                      setFlipped(false);
                    }}
                    aria-label="Previous card"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentIndex >= cards.length - 1}
                    onClick={() => {
                      setCurrentIndex((i) => Math.min(cards.length - 1, i + 1));
                      setFlipped(false);
                    }}
                    aria-label="Next card"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleMastery(activeCard, "learning")}
                  >
                    <RefreshCw className="mr-1.5 h-4 w-4 text-amber-500" />
                    Study Again
                  </Button>
                  <Button onClick={() => handleMastery(activeCard, "known")}>
                    <CheckCircle2 className="mr-1.5 h-4 w-4" />
                    I Know This
                  </Button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function FlashcardsPage() {
  return (
    <ProtectedRoute>
      <FlashcardsStudioContent />
    </ProtectedRoute>
  );
}