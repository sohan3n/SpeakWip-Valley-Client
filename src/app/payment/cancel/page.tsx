import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <AlertTriangle className="h-9 w-9" />
      </div>
      <h1 className="mt-4 font-serif text-3xl font-semibold">Payment Cancelled</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        You cancelled the checkout session. You can return anytime to complete enrollment.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/courses" className={buttonVariants({ variant: "default" })}>
          Back to Courses
        </Link>
        <Link href="/dashboard/student" className={buttonVariants({ variant: "outline" })}>
          Dashboard
        </Link>
      </div>
    </div>
  );
}