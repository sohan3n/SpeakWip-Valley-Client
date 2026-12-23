"use client";

import { toast } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatusBadge, type SemanticStatus } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ALL_STATUSES: SemanticStatus[] = [
  "pending",
  "paid",
  "approved",
  "completed",
  "cancelled",
  "active",
  "unlocked",
  "blocked",
  "locked",
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-primary">Speakwip Valley</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Phase 1.2 Theme, Typography & Toast Check
          </p>
        </div>
        <ThemeToggle />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">
            Semantic Status Badges
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => toast.success("Toast system working!")}>
          Test Success Toast
        </Button>
        <Button
          variant="outline"
          className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
          onClick={() => toast.error("Sample error toast")}
        >
          Test Error Toast
        </Button>
      </div>
    </main>
  );
}