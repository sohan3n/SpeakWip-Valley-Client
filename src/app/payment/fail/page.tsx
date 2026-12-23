import Link from "next/link";
import { XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function PaymentFailPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
        <XCircle className="h-9 w-9" />
      </div>
      <h1 className="mt-4 font-serif text-3xl font-semibold">Payment Failed</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The transaction could not be completed. No charge was confirmed.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/courses" className={buttonVariants({ variant: "default" })}>
          Try Again
        </Link>
        <Link href="/dashboard/student" className={buttonVariants({ variant: "outline" })}>
          Dashboard
        </Link>
      </div>
    </div>
  );
}