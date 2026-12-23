import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "ورود با شماره موبایل",
  description: "ورود به حساب کاربری با شماره موبایل و کد تأیید",
  robots: { index: false, follow: true },
};

// Render the login page with server-provided metadata.
export default function LoginPage() {
  return <LoginForm />;
}
