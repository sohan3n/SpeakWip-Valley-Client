"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpenText,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  Star,
  Volume2,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5, ease: "easeOut" },
} as const;

const FLAGSHIP_COURSES = [
  {
    badge: "A1–A2 Foundations",
    title: "English Essentials",
    icon: GraduationCap,
    description:
      "Beginner foundations plus all essential functionals — a complete pathway that carries you from A1 to C2 with nothing skipped.",
    topics: ["Foundations", "Essential functionals", "A1 → C2 pathway"],
  },
  {
    badge: "B1–C2 Mastery",
    title: "Expanded English Core",
    icon: BookOpenText,
    description:
      "The mastery layer for confident, precise English in study, work, and everyday conversation.",
    topics: [
      "Phrasal verbs",
      "Idioms",
      "Advanced functionals",
      "Past of modals",
      "Passive voice",
      "Advanced grammar",
    ],
  },
];

const STEPS = [
  {
    number: "01",
    title: "Join an Offline Batch (Hathazari) or Choose Tools Pass",
    description:
      "Study in person with a Hathazari cohort, or start with a Tools Pass if you prefer learning on your own schedule.",
  },
  {
    number: "02",
    title: "Unlock Instantly",
    description:
      "Pay online via SSLCommerz or Stripe and get instant verification — or redeem an Offline Cohort Code from your class.",
  },
  {
    number: "03",
    title: "Practice All 4 Skills Daily",
    description:
      "Flashcards, reading stories, the speaking bot, and the writing coach — a few focused minutes every day.",
  },
];

const SKILLS = [
  {
    title: "Vocabulary & Flashcards",
    icon: Layers,
    description:
      "Turn sheet photos or pasted text into decks with Bangla meanings, UK audio with fallback, favorites, and mastery tracking.",
  },
  {
    title: "Reading Stories",
    icon: BookOpenText,
    description:
      "AI stories built from your saved decks, with select-to-translate Bangla popovers right on the page.",
  },
  {
    title: "Listening & Resources",
    icon: Headphones,
    description:
      "A built-in British (en-GB) story player plus curated channels and podcasts to train your ear.",
  },
  {
    title: "Speaking & Writing AI",
    icon: Mic,
    description:
      "A multi-level CEFR (A1–C2) speaking chatbot, plus an AI writing coach and daily journal.",
  },
];

function FlashcardPreview() {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="mx-auto w-full max-w-md lg:max-w-none">
      <div className="mb-4 flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Sample flashcard
        </span>
        <span className="text-xs text-muted-foreground">
          Tap the card to flip
        </span>
      </div>

      <div className="[perspective:1200px]">
        <motion.button
          type="button"
          onClick={() => setFlipped((prev) => !prev)}
          aria-pressed={flipped}
          aria-label={
            flipped
              ? "Sample flashcard: show the word side"
              : "Sample flashcard: show the meaning side"
          }
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="block w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative min-h-[17rem] w-full [transform-style:preserve-3d]"
          >
            {/* Front — word, part of speech, IPA, star & speaker cues */}
            <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-lg [backface-visibility:hidden]">
              <div className="flex items-start justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Daily Deck · 12 / 20
                </span>
                <Star className="h-4 w-4 fill-current text-accent" />
              </div>

              <div>
                <p className="font-serif text-4xl font-bold text-foreground">
                  Serene
                </p>
                <p className="mt-1.5 text-sm italic text-muted-foreground">
                  adjective
                </p>
                <p className="mt-2 font-mono text-sm text-primary">
                  /sɪˈriːn/
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Volume2 className="h-4 w-4" />
                  UK audio
                </span>
                <span className="text-xs font-medium text-accent">
                  Tap to flip →
                </span>
              </div>
            </div>

            {/* Back — English meaning, Bangla meaning, example */}
            <div className="absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden rounded-2xl border border-primary/30 bg-card p-6 shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  English
                </p>
                <p className="mt-1 text-base text-foreground">
                  Calm, peaceful, and untroubled
                </p>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  বাংলা
                </p>
                <p className="mt-1 text-base text-foreground">
                  শান্ত, শান্তিময়, নিথর
                </p>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-xs italic text-muted-foreground">
                  “The valley was completely serene in the morning light.”
                </p>
              </div>
            </div>
          </motion.div>
        </motion.button>
      </div>

      <p className="mt-4 px-1 text-center text-xs text-muted-foreground">
        Exactly how your daily practice deck feels — word first, meaning on
        flip.
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="flex-1">
      {/* ───────────────────────── a) Hero ───────────────────────── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <motion.div {...fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-accent"
              />
              Hathazari Offline Cohorts • AI Practice Companion
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Master practical English — from{" "}
              <span className="text-primary">A1 foundations</span> to{" "}
              <span className="text-primary">C2 fluency</span>.
            </h1>

            <p className="mt-5 text-lg text-muted-foreground">
              Real offline classes in Hathazari, paired with daily AI practice
              that keeps you improving every single day.
            </p>

            <p className="mt-3 text-sm text-muted-foreground">
              Built for Hathazari students — including Madrasa learners — with a
              4-skills companion covering flashcards, stories, listening,
              speaking, and writing.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/courses"
                className={cn(
                  buttonVariants({ className: "h-11 px-6 text-sm" })
                )}
              >
                Explore Courses
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    className: "h-11 px-6 text-sm",
                  })
                )}
              >
                Get Started
              </Link>
            </div>
          </motion.div>

          <motion.div {...fadeUp} transition={{ duration: 0.55, ease: "easeOut" }}>
            <FlashcardPreview />
          </motion.div>
        </div>
      </section>

      {/* ─────────────── b) Flagship Courses Preview ─────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <motion.div {...fadeUp} className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Flagship Courses
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Two flagship courses, one clear path
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Start with the foundations or jump straight to mastery — both are
            taught in person and reinforced daily online.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {FLAGSHIP_COURSES.map((course) => (
            <motion.article
              key={course.title}
              {...fadeUp}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex w-fit items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {course.badge}
                </span>
                <course.icon
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-accent"
                />
              </div>

              <h3 className="mt-5 font-serif text-2xl font-bold text-foreground">
                {course.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {course.description}
              </p>

              <ul className="mt-5 flex flex-wrap gap-2">
                {course.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-full border border-border bg-secondary px-2.5 py-1 text-xs text-muted-foreground"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>

        <motion.div {...fadeUp} className="mt-8 flex justify-center">
          <Link
            href="/courses"
            className={cn(
              buttonVariants({ variant: "outline", className: "h-11 px-6" })
            )}
          >
            View All Courses &amp; Workshops
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </section>

      {/* ─────────────────── c) How It Works ─────────────────── */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-border bg-secondary/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <motion.div {...fadeUp} className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              How It Works
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              From enrollment to daily practice
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Three simple steps stand between you and consistent English
              practice.
            </p>
          </motion.div>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <motion.li
                key={step.number}
                {...fadeUp}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <span className="font-serif text-3xl font-bold text-accent">
                  {step.number}
                </span>
                <h3 className="mt-4 font-serif text-lg font-semibold leading-snug text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── d) 4-Skills + AI Ecosystem Showcase ───────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <motion.div {...fadeUp} className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Practice Studio
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            All 4 skills, one AI-powered companion
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Vocabulary, reading, listening, speaking, and writing — connected by
            the decks you save every day.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((skill) => (
            <motion.article
              key={skill.title}
              {...fadeUp}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <skill.icon
                  aria-hidden="true"
                  className="h-5 w-5 text-primary"
                />
              </span>
              <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">
                {skill.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {skill.description}
              </p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ─────────────────── e) Final CTA Band ─────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <motion.div
          {...fadeUp}
          className="rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-10"
        >
          <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to speak real English?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-primary-foreground/80 sm:text-base">
            Explore the flagship courses in Hathazari, or create your student
            account and start practicing all 4 skills with your AI companion
            today.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/courses"
              className={cn(
                buttonVariants({
                  className:
                    "h-11 bg-primary-foreground px-6 text-primary hover:bg-primary-foreground/90 hover:text-primary",
                })
              )}
            >
              Explore Courses
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className={cn(
                buttonVariants({
                  variant: "outline",
                  className:
                    "h-11 border-primary-foreground/50 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:border-primary-foreground/50 dark:bg-transparent dark:hover:bg-primary-foreground/10 dark:hover:text-primary-foreground",
                })
              )}
            >
              Create Student Account
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
