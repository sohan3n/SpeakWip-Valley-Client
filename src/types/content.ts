export interface CourseInstructor {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Course {
  _id: string;
  title: string;
  slug: string;
  description: string;
  level: "A1-A2" | "B1-C2" | "All";
  category: "foundation" | "core" | "workshop";
  priceBDT: number;
  priceUSD: number;
  seatLimit: number;
  enrolledCount: number;
  thumbnailUrl?: string;
  instructorId?: CourseInstructor | string;
  syllabusTopics: string[];
  scheduleNote?: string;
  isPublished: boolean;
  createdAt?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ResourceItem {
  _id: string;
  title: string;
  type: "youtube" | "podcast" | "article";
  creatorName: string;
  url: string;
  cefrLevels: Array<"A1" | "A2" | "B1" | "B2" | "C1" | "C2">;
  description: string;
  thumbnailUrl?: string;
  createdAt?: string;
}