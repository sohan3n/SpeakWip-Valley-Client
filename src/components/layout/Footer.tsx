"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { BookOpen, MapPin } from "lucide-react";

// Client reads the live year; the prerendered HTML uses a static fallback so
// Next.js never sees new Date() during prerender (no setState-in-effect either).
const emptySubscribe = () => () => {};
const getYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

export function Footer() {
  const pathname = usePathname();
  const year = useSyncExternalStore(emptySubscribe, getYear, getServerYear);

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-serif text-lg font-bold">
              Speakwip Valley
            </span>
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Offline English mastery cohorts paired with AI-powered flashcards,
            reading stories, listening, speaking, and writing tools.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            Hathazari, Chattogram, Bangladesh
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-sm font-semibold text-foreground">Explore</h4>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
              <Link href="/courses" className="hover:text-primary">
                Courses & Workshops
              </Link>
            </li>
            <li>
              <Link href="/practice" className="hover:text-primary">
                4-Skills Practice Studio
              </Link>
            </li>
            <li>
              <Link href="/resources" className="hover:text-primary">
                Curated Resources
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="hover:text-primary">
                How It Works
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-sm font-semibold text-foreground">
            Student Access
          </h4>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
              <Link href="/login" className="hover:text-primary">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-primary">
                Create Student Account
              </Link>
            </li>
            <li>
              <Link href="/dashboard/student" className="hover:text-primary">
                Student Dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70 px-4 py-4 text-center text-xs text-muted-foreground">
        © {year} Speakwip Valley. All rights reserved.
      </div>
    </footer>
  );
}