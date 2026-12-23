import type { Metadata } from "next";
import { DirectionProvider } from "@/components/ui/direction";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  title: "کتابخانهٔ اجزای رابط",
  description: "سامانهٔ طراحی فارسی",
};

// Set document direction before hydration so portals and text agree.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <DirectionProvider dir="rtl">
            <TooltipProvider>{children}</TooltipProvider>
          </DirectionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
