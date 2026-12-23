import type { Metadata } from "next";
import { connection } from "next/server";
import { AccountOverview } from "@/features/account/account-overview";

export const metadata: Metadata = {
  title: "حساب کاربری",
  robots: { index: false, follow: false },
};

// Render the account overview as a private page.
export default async function AccountPage() {
  await connection();
  return <AccountOverview serverNow={new Date().toISOString()} />;
}
