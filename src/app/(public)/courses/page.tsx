"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Course, PaginationMeta } from "@/types/content";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 4,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "4",
        sort,
      });
      if (search) params.set("search", search);
      if (level !== "all") params.set("level", level);
      if (category !== "all") params.set("category", category);

      const data = await apiFetch<{
        success: boolean;
        courses: Course[];
        pagination: PaginationMeta;
      }>(`/api/courses?${params.toString()}`);

      setCourses(data.courses);
      setPagination(data.pagination);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load courses right now."
      );
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, level, category]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setLevel("all");
    setCategory("all");
    setSort("newest");
    setPage(1);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 space-y-2">
        <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-accent">
          Hathazari Offline Cohorts & Workshops
        </span>
        <h1 className="font-serif text-4xl font-bold text-primary">
          Courses & Skill Workshops
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Enrolling in any Speakwip Valley course unlocks full access to our AI
          Flashcard Studio, Story Reading Lab, Speaking Bot, and Writing Coach.
        </p>
      </div>

      {/* Server-side Search, Filter & Sort Controls */}
      <div className="mb-8 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm md:grid-cols-12">
        <form
          onSubmit={handleSearchSubmit}
          className="flex gap-2 md:col-span-5"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses or topics..."
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>

        <select
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2"
        >
          <option value="all">All Levels</option>
          <option value="A1-A2">A1–A2</option>
          <option value="B1-C2">B1–C2</option>
          <option value="All">All CEFR</option>
        </select>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm md:col-span-2"
        >
          <option value="all">All Types</option>
          <option value="foundation">Foundation</option>
          <option value="core">Core</option>
          <option value="workshop">Workshop</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm md:col-span-3"
        >
          <option value="newest">Sort: Newest</option>
          <option value="popular">Sort: Most Popular</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <Card className="border-destructive/40 py-12 text-center">
          <CardContent className="space-y-4">
            <p className="text-sm text-destructive">{error}</p>
            <Button onClick={fetchCourses}>Retry</Button>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading && !error && courses.length === 0 && (
        <Card className="py-16 text-center">
          <CardContent className="space-y-4">
            <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
            <div className="space-y-1">
              <h3 className="font-serif text-xl font-semibold">
                No matching courses found
              </h3>
              <p className="text-sm text-muted-foreground">
                Try clearing your search or selecting another level filter.
              </p>
            </div>
            <Button variant="outline" onClick={resetFilters}>
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Courses Grid */}
      {!loading && !error && courses.length > 0 && (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {courses.map((course) => {
              const seatsLeft = Math.max(0, course.seatLimit - course.enrolledCount);
              return (
                <Card
                  key={course._id}
                  className="flex flex-col overflow-hidden transition-shadow hover:shadow-md"
                >
                  {course.thumbnailUrl && (
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-44 w-full object-cover"
                    />
                  )}
                  <CardHeader className="space-y-2 pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {course.level}
                      </span>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                        {course.category}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-foreground">
                      {course.title}
                    </h2>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-4">
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {course.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-accent" />
                        {seatsLeft > 0
                          ? `${seatsLeft} seats left`
                          : "Batch full"}
                      </span>
                      <span className="tabular-nums font-semibold text-foreground">
                        ৳{course.priceBDT.toLocaleString()} / ${course.priceUSD}
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="border-t border-border/70 pt-4">
                    <Link
                      href={`/courses/${course.slug || course._id}`}
                      className={buttonVariants({
                        className: "w-full justify-between",
                      })}
                    >
                      View Details & Enroll
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="mt-10 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-muted-foreground tabular-nums">
              Showing page {pagination.page} of {pagination.totalPages} (
              {pagination.total} total)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}