import { cn } from "@/lib/utils";

export type SemanticStatus =
  | "pending"
  | "paid"
  | "approved"
  | "completed"
  | "cancelled"
  | "active"
  | "unlocked"
  | "blocked"
  | "locked";

const STATUS_STYLES: Record<SemanticStatus, string> = {
  pending: "bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FCD34D]",
  paid: "bg-[#DCFCE7] text-[#166534] dark:bg-[#052E16] dark:text-[#86EFAC]",
  approved: "bg-[#DBEAFE] text-[#1E40AF] dark:bg-[#172554] dark:text-[#93C5FD]",
  completed: "bg-[#D1FAE5] text-[#065F46] dark:bg-[#022C22] dark:text-[#6EE7B7]",
  cancelled: "bg-[#F1F5F9] text-[#475569] dark:bg-[#1E293B] dark:text-[#CBD5E1]",
  active: "bg-[#DCFCE7] text-[#166534] dark:bg-[#052E16] dark:text-[#86EFAC]",
  unlocked: "bg-[#DCFCE7] text-[#166534] dark:bg-[#052E16] dark:text-[#86EFAC]",
  blocked: "bg-[#FEE2E2] text-[#991B1B] dark:bg-[#450A0A] dark:text-[#FCA5A5]",
  locked: "bg-[#FEF3C7] text-[#92400E] dark:bg-[#422006] dark:text-[#FBBF24]",
};

export function StatusBadge({
  status,
  className,
}: {
  status: SemanticStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        STATUS_STYLES[status],
        className
      )}
    >
      {status}
    </span>
  );
}