import { Skeleton } from "@/components/ui/skeleton";

// Show a ready-to-render shell while the request-time account page loads.
export default function AccountLoading() {
  return (
    <main
      className="mx-auto grid w-full max-w-5xl gap-6 p-4 sm:p-6"
      role="status"
      aria-label="در حال بارگذاری حساب کاربری"
    >
      <Skeleton className="h-9 w-48" />
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-64 md:col-span-2" />
      </div>
    </main>
  );
}
