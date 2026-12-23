import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-accent">
        404 Error
      </span>
      <h1 className="font-serif text-4xl font-bold text-primary">
        Page Not Found
      </h1>
      <p className="text-sm text-muted-foreground">
        The page you are looking for may have been moved or doesn’t exist.
      </p>
      <Link href="/" className={buttonVariants()}>
        Back to Home
      </Link>
    </main>
  );
}