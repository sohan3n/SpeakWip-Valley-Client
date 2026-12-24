"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Loader2, BookOpen, FileText, Users } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/dashboardApi";
import type {
  CourseItem,
  EnrollmentItem,
  EnrollmentStatus,
  ResourceItem,
} from "@/types/phase4";

const STATUS_OPTIONS: EnrollmentStatus[] = [
  "pending",
  "paid",
  "approved",
  "completed",
  "cancelled",
];

function InstructorContent() {
  const [tab, setTab] = useState<"courses" | "resources" | "enrollments">("courses");
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    category: "Spoken English",
    feeBdt: "2500",
    feeUsd: "25",
    seatLimit: "30",
    duration: "3 Months",
  });

  const [resourceForm, setResourceForm] = useState({
    title: "",
    type: "PDF",
    url: "",
    description: "",
  });

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [cRes, rRes, eRes] = await Promise.allSettled([
        apiRequest<{ courses?: CourseItem[]; data?: CourseItem[] }>("/api/courses?limit=50"),
        apiRequest<{ resources?: ResourceItem[]; data?: ResourceItem[] }>("/api/resources"),
        apiRequest<{ enrollments?: EnrollmentItem[]; data?: EnrollmentItem[] }>("/api/enrollments/instructor"),
      ]);
      if (cRes.status === "fulfilled")
        setCourses(cRes.value.courses || cRes.value.data || []);
      if (rRes.status === "fulfilled")
        setResources(rRes.value.resources || rRes.value.data || []);
      if (eRes.status === "fulfilled")
        setEnrollments(eRes.value.enrollments || eRes.value.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/courses", {
        method: "POST",
        body: JSON.stringify({
          ...courseForm,
          priceBDT: Number(courseForm.feeBdt),
          priceUSD: Number(courseForm.feeUsd),
          seatLimit: Number(courseForm.seatLimit),
        }),
      });
      toast.success("Course created!");
      setCourseForm({
        title: "",
        description: "",
        category: "Spoken English",
        feeBdt: "2500",
        feeUsd: "25",
        seatLimit: "30",
        duration: "3 Months",
      });
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not create course.");
    }
  };

  const handleDeleteCourse = async (id: string) => {
    try {
      await apiRequest(`/api/courses/${id}`, { method: "DELETE" });
      toast.success("Course deleted.");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not delete course.");
    }
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/resources", {
        method: "POST",
        body: JSON.stringify(resourceForm),
      });
      toast.success("Resource added!");
      setResourceForm({ title: "", type: "PDF", url: "", description: "" });
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not add resource.");
    }
  };

  const handleDeleteResource = async (id: string) => {
    try {
      await apiRequest(`/api/resources/${id}`, { method: "DELETE" });
      toast.success("Resource removed.");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not remove resource.");
    }
  };

  const handleStatusChange = async (id: string, status: EnrollmentStatus) => {
    try {
      await apiRequest(`/api/enrollments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Enrollment updated to ${status}.`);
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Could not update status.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
          Instructor Console
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage courses, study resources, and student enrollment statuses.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Courses</span>
            <BookOpen className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-3xl font-semibold">{courses.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Resources</span>
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-3xl font-semibold">{resources.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm">Enrollments</span>
            <Users className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-3xl font-semibold">{enrollments.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["courses", "resources", "enrollments"] as const).map((t) => (
          <Button
            key={t}
            variant={tab === t ? "default" : "outline"}
            size="sm"
            onClick={() => setTab(t)}
            className="capitalize"
          >
            {t}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      ) : tab === "courses" ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCourse}
            className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2"
          >
            <h2 className="sm:col-span-2 font-serif text-lg font-semibold">
              Add New Course
            </h2>
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input
                value={courseForm.title}
                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input
                value={courseForm.category}
                onChange={(e) =>
                  setCourseForm({ ...courseForm, category: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Description</Label>
              <Input
                value={courseForm.description}
                onChange={(e) =>
                  setCourseForm({ ...courseForm, description: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Fee (BDT)</Label>
              <Input
                type="number"
                value={courseForm.feeBdt}
                onChange={(e) => setCourseForm({ ...courseForm, feeBdt: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Fee (USD)</Label>
              <Input
                type="number"
                value={courseForm.feeUsd}
                onChange={(e) => setCourseForm({ ...courseForm, feeUsd: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Seat Limit</Label>
              <Input
                type="number"
                value={courseForm.seatLimit}
                onChange={(e) =>
                  setCourseForm({ ...courseForm, seatLimit: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Duration</Label>
              <Input
                value={courseForm.duration}
                onChange={(e) =>
                  setCourseForm({ ...courseForm, duration: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                Create Course
              </Button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card p-5">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4">Course</th>
                  <th className="py-2 pr-4">Fees</th>
                  <th className="py-2 pr-4">Seats</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {courses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No courses yet. Create your first course above.
                    </td>
                  </tr>
                ) : courses.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 pr-4 font-medium">{c.title}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      ৳{c.priceBDT} / ${c.priceUSD}
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{c.seatLimit}</td>
                    <td className="py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCourse(c._id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === "resources" ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateResource}
            className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2"
          >
            <h2 className="sm:col-span-2 font-serif text-lg font-semibold">
              Add Resource
            </h2>
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input
                value={resourceForm.title}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, title: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Input
                value={resourceForm.type}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, type: e.target.value })
                }
                placeholder="PDF, Video, Article"
                required
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>URL</Label>
              <Input
                type="url"
                value={resourceForm.url}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, url: e.target.value })
                }
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                Add Resource
              </Button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card p-5">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {resources.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No resources yet. Add your first resource above.
                    </td>
                  </tr>
                ) : resources.map((r) => (
                  <tr key={r._id}>
                    <td className="py-3 pr-4 font-medium">{r.title}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{r.type}</td>
                    <td className="py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteResource(r._id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card p-5">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Item</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {enrollments.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    No enrollments yet. They will appear once students enroll.
                  </td>
                </tr>
              ) : enrollments.map((en) => (
                <tr key={en._id}>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{en.studentId?.name || "Student"}</p>
                    <p className="text-xs text-muted-foreground">{en.studentId?.email}</p>
                  </td>
                  <td className="py-3 pr-4">
                    {en.type === "tools_pass"
                      ? "Tools-Only Pass"
                      : en.courseId?.title || "Course"}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={en.status} />
                  </td>
                  <td className="py-3">
                    <select
                      value={en.status}
                      onChange={(e) =>
                        handleStatusChange(en._id, e.target.value as EnrollmentStatus)
                      }
                      className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function InstructorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["instructor", "admin"]}>
      <InstructorContent />
    </ProtectedRoute>
  );
}