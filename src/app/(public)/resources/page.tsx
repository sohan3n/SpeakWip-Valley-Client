"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  FileText,
  Headphones,
  Search,
  PlaySquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { ResourceItem } from "@/types/content";

export default function ResourcesPage() {
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [type, setType] = useState("all");
  const [level, setLevel] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (type !== "all") params.set("type", type);
      if (level !== "all") params.set("level", level);
      if (search) params.set("search", search);

      const query = params.toString() ? `?${params.toString()}` : "";
      const data = await apiFetch<{
        success: boolean;
        resources: ResourceItem[];
      }>(`/api/resources${query}`);
      setResources(data.resources);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load resources."
      );
    } finally {
      setLoading(false);
    }
  }, [type, level, search]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-accent">
          Curated Listening & Learning Hub
        </span>
        <h1 className="font-serif text-4xl font-bold text-primary">
          Recommended English Resources
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Hand-picked YouTube channels, podcasts, and talks to train your ear
          with natural British and global English outside the classroom.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm md:grid-cols-12">
        <form onSubmit={handleSearch} className="flex gap-2 md:col-span-6">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search channel, podcast, or creator..."
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm md:col-span-3"
        >
          <option value="all">All Types</option>
          <option value="youtube">YouTube Channels</option>
          <option value="podcast">Podcasts</option>
          <option value="article">Articles</option>
        </select>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm md:col-span-3"
        >
          <option value="all">All CEFR Levels</option>
          {["A1", "A2", "B1", "B2", "C1", "C2"].map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      )}

      {!loading && error && (
        <Card className="py-12 text-center">
          <CardContent className="space-y-4">
            <p className="text-sm text-destructive">{error}</p>
            <Button onClick={fetchResources}>Retry</Button>
          </CardContent>
        </Card>
      )}

      {!loading && !error && resources.length === 0 && (
        <Card className="py-14 text-center">
          <CardContent className="space-y-2">
            <p className="font-serif text-lg font-semibold">
              No resources matched your filter
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setType("all");
                setLevel("all");
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !error && resources.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((item) => (
            <Card key={item._id} className="flex flex-col justify-between">
              <CardHeader className="space-y-2 pb-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium capitalize text-foreground">
                    {item.type === "youtube" && (
                      <PlaySquare className="h-3.5 w-3.5 text-accent" />
                    )}
                    {item.type === "podcast" && (
                      <Headphones className="h-3.5 w-3.5 text-primary" />
                    )}
                    {item.type === "article" && (
                      <FileText className="h-3.5 w-3.5 text-primary" />
                    )}
                    {item.type}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {item.cefrLevels.slice(0, 3).map((lvl) => (
                      <span
                        key={lvl}
                        className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                      >
                        {lvl}
                      </span>
                    ))}
                  </div>
                </div>
                <h2 className="font-serif text-xl font-bold text-foreground">
                  {item.title}
                </h2>
                <p className="text-xs font-medium text-muted-foreground">
                  by {item.creatorName}
                </p>
              </CardHeader>

              <CardContent className="flex-1 text-sm text-muted-foreground">
                {item.description}
              </CardContent>

              <CardFooter className="pt-3">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  Open Resource
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}