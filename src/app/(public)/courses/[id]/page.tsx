"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Users,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";
import type { Course } from "@/types/content";

export default function CourseDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;
    setLoading(true);
    apiFetch<{ success: boolean; course: Course }>(`/api/courses/${params.id}`)
      .then((data) => setCourse(data.course))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Course not found.")
      )
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-12">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </main>
    );
  }

  if (error || !course) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-serif text-3xl font-bold text-primary">
          Course Not Found
        </h1>
        <p className="text-sm text-muted-foreground">
          {error || "This course may have been removed."}
        </p>
        <Link href="/courses" className={buttonVariants()}>
          Back to Courses
        </Link>
      </main>
    );
  }

  const seatsLeft = Math.max(0, course.seatLimit - course.enrolledCount);
  const isFull = seatsLeft <= 0;
  const instructorName =
    typeof course.instructorId === "object" && course.instructorId?.name
      ? course.instructorId.name
      : "Speakwip Valley Faculty";

  const handleEnroll = () => {
    const checkoutUrl = `/checkout/${course._id}`;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(checkoutUrl)}`);
      return;
    }
    router.push(checkoutUrl);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/courses"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Courses
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left: Overview & Syllabus */}
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {course.level}
              </span>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium capitalize text-muted-foreground">
                {course.category}
              </span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">
              {course.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {course.description}
            </p>
          </div>

          {course.thumbnailUrl && (
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="h-64 w-full rounded-2xl border border-border object-cover"
            />
          )}

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-xl">
                What You’ll Master
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {course.syllabusTopics.length > 0 ? (
                course.syllabusTopics.map((topic, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{topic}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  Full syllabus will be shared in your first offline session.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Enrollment Card */}
        <div>
          <Card className="sticky top-24 shadow-sm">
            <CardHeader className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Course Fee
              </p>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-serif text-3xl font-bold text-primary">
                  ৳{course.priceBDT.toLocaleString()}
                </span>
                <span className="text-sm text-muted-foreground">
                  or ${course.priceUSD} USD
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2.5 border-y border-border py-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-accent" />
                  <span>{course.scheduleNote || "Hathazari Offline Batch"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-accent" />
                  <span>Instructor: {instructorName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-accent" />
                  <span className="tabular-nums">
                    {isFull
                      ? "Batch is currently full"
                      : `${seatsLeft} of ${course.seatLimit} seats remaining`}
                  </span>
                </div>
              </div>

              <Button
                className="w-full"
                disabled={isFull}
                onClick={handleEnroll}
              >
                {isFull ? "Batch Full" : "Enroll Now"}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Includes full access to all 4-Skills AI tools after verification.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}