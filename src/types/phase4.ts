export type EnrollmentStatus =
  | "pending"
  | "paid"
  | "approved"
  | "completed"
  | "cancelled";

export type PaymentProvider = "stripe" | "sslcommerz" | "manual";

export interface EnrollmentItem {
  _id: string;
  studentId?: {
    _id: string;
    name: string;
    email: string;
    role?: string;
    avatar?: string;
  };
  courseId?: {
    _id: string;
    title: string;
    slug?: string;
    priceBDT?: number;
    priceUSD?: number;
    category?: string;
    thumbnail?: string;
  } | null;
  type: "course" | "tools_pass";
  amount: number;
  currency: "BDT" | "USD";
  paymentMethod: PaymentProvider;
  transactionId?: string;
  status: EnrollmentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface AccessCodeItem {
  _id: string;
  code: string;
  label?: string;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string;
  createdAt: string;
}

export interface ManagedUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
  avatar?: string;
  isBlocked: boolean;
  isVerified: boolean;
  hasToolsAccess: boolean;
  createdAt: string;
}

export interface CourseItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  priceBDT: number;
  priceUSD: number;
  seatLimit: number;
  enrolledCount?: number;
  duration?: string;
  schedule?: string;
  level?: string;
  thumbnail?: string;
  isPublished?: boolean;
}

export interface ResourceItem {
  _id: string;
  title: string;
  description?: string;
  type: string;
  url: string;
  category?: string;
}