import type { ReactNode } from "react";

// Keep the catalog readable on phones and wide screens.
export function CatalogLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto grid min-h-screen max-w-5xl content-start gap-8 px-4 py-10 sm:px-8 sm:py-16">
      <header className="border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      </header>
      {children}
    </main>
  );
}
