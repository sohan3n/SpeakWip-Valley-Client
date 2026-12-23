export type UserRole = "student" | "instructor" | "admin";

export type AccessSource =
  | "none"
  | "course_enrollment"
  | "tools_pass"
  | "cohort_code"
  | "offline_cohort";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  isBlocked: boolean;
  isVerified: boolean;
  hasToolsAccess: boolean;
  accessSource: AccessSource;
  cohortNote?: string;
  createdAt?: string;
}