"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  Minus,
  Maximize2,
  X,
  Mic,
  MicOff,
  Send,
  Volume2,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/dashboardApi";
import { speakBritishFallback } from "@/lib/audio";
import { cn } from "@/lib/utils";

type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGE: ChatMsg = {
  role: "assistant",
  content:
    "Assalamu alaikum! I'm your Speakwip Valley British English speaking tutor. Pick your CEFR level above, tap the microphone or type a sentence, and let's start practising!",
};

export default function SpeakingTutorWidget({
  fullView = false,
}: {
  fullView?: boolean;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const hasAccess =
    Boolean(user?.hasToolsAccess) ||
    user?.role === "admin" ||
    user?.role === "instructor";

  const [open, setOpen] = useState(fullView);
  const [minimized, setMinimized] = useState(false);
  const [levels, setLevels] = useState<CefrLevel[]>(["B1"]);
  const [messages, setMessages] = useState<ChatMsg[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef<any>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  // Avoid showing duplicate floating icon on the full-screen speaking page
  if (!fullView && pathname === "/practice/speaking") {
    return null;
  }

  const toggleLevel = (lvl: CefrLevel) => {
    setLevels((prev) => {
      if (prev.includes(lvl)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== lvl);
      }
      return [...prev, lvl];
    });
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text || sending || !hasAccess) return;

    const nextMessages: ChatMsg[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");

    try {
      setSending(true);
      const res = await apiRequest<{ reply: string }>("/api/speaking/chat", {
        method: "POST",
        body: JSON.stringify({ messages: nextMessages, levels }),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply },
      ]);
    } catch (err: any) {
      toast.error(err.message || "Tutor could not respond.");
    } finally {
      setSending(false);
    }
  };

  const toggleMic = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast.error("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = "en-GB";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setMinimized(false);
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  };

  const panelContent = (
    <div
      className={cn(
        "flex flex-col overflow-hidden border border-border bg-card shadow-xl",
        fullView
          ? "h-[calc(100vh-11rem)] min-h-[500px] rounded-2xl"
          : "fixed bottom-5 right-5 z-50 h-[520px] w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
        <div className="min-w-0">
          <p className="truncate font-serif text-sm font-semibold">
            AI Speaking Tutor
          </p>
          <p className="text-[11px] opacity-85">British RP · {levels.join(", ")}</p>
        </div>

        {!fullView && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="rounded p-1 hover:bg-white/15"
              title="Minimize"
              aria-label="Minimize chat"
            >
              <Minus className="h-4 w-4" />
            </button>
            <Link
              href="/practice/speaking"
              className="rounded p-1 hover:bg-white/15"
              title="Open Full View"
              aria-label="Open full speaking view"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleClose}
              className="rounded p-1 hover:bg-white/15"
              title="Close"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Multi-select CEFR Level Chips */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-background px-3 py-2">
        <span className="mr-1 text-[11px] font-medium text-muted-foreground">CEFR:</span>
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => toggleLevel(lvl)}
            className={cn(
              "rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
              levels.includes(lvl)
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Body */}
      {!hasAccess ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <Lock className="mb-3 h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">
            Speaking Tutor is locked
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Enroll in a course, get the Tools Pass, or redeem your cohort code.
          </p>
          <Link
            href={user ? "/practice" : "/login"}
            className={cn(buttonVariants({ size: "sm" }), "mt-4")}
          >
            {user ? "Unlock Tools" : "Sign In"}
          </Link>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={cn(
                  "flex",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-foreground"
                  )}
                >
                  <p>{msg.content}</p>
                  {msg.role === "assistant" && (
                    <button
                      type="button"
                      onClick={() => speakBritishFallback(msg.content, 0.95)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Listen (UK)
                    </button>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Tutor is replying...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-border bg-background p-3"
          >
            <Button
              type="button"
              size="icon"
              variant={listening ? "destructive" : "outline"}
              onClick={toggleMic}
              aria-label="Toggle microphone"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? "Listening..." : "Speak or type in English..."}
              disabled={sending}
            />
            <Button type="submit" size="icon" disabled={sending || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </>
      )}
    </div>
  );

  if (fullView) return panelContent;

  if (!open || minimized) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setMinimized(false);
        }}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
        title={minimized ? "Resume AI Speaking Tutor" : "Open AI Speaking Tutor"}
        aria-label="Open AI Speaking Tutor"
      >
        <MessageCircle className="h-6 w-6" />
        {minimized && (
          <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-amber-500" />
        )}
      </button>
    );
  }

  return panelContent;
}