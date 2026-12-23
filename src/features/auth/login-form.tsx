"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Smartphone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Normalize Persian and Arabic numerals for phone and code validation.
function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹٠-٩]/g, (digit) => {
      const code = digit.charCodeAt(0);
      return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660);
    })
    .replace(/[^0-9]/g, "");
}

// Group an Iranian mobile number for easier reading.
function formatPhone(value: string) {
  return [value.slice(0, 4), value.slice(4, 7), value.slice(7, 11)]
    .filter(Boolean)
    .join(" ");
}

// Collect the phone number and display the verification step.
export function LoginForm() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [error, setError] = useState("");

  // Validate inputs before advancing or requesting verification.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "phone") {
      if (!/^09\d{9}$/.test(normalizeDigits(phone))) {
        setError("شماره موبایل معتبر وارد کنید؛ مانند ۰۹۱۲۳۴۵۶۷۸۹.");
        return;
      }
      setError("");
      setStep("code");
      return;
    }
    if (!/^\d{6}$/.test(normalizeDigits(code))) {
      setError("کد تأیید شش رقمی را وارد کنید.");
      return;
    }
    router.push("/account");
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
      <section
        aria-labelledby="login-title"
        className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-10"
      >
        <div className="mb-8 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <ShieldCheck aria-hidden="true" className="size-6" />
        </div>
        <h1 id="login-title" className="text-2xl font-bold tracking-tight">
          ورود به حساب کاربری
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {step === "phone" ? (
            "شماره موبایل خود را وارد کنید تا به مرحله تأیید بروید."
          ) : (
            <>
              کد تأیید را برای شماره <bdi dir="ltr">{formatPhone(phone)}</bdi>{" "}
              وارد کنید.
            </>
          )}
        </p>
        <form onSubmit={handleSubmit} className="mt-8 grid gap-5" noValidate>
          {step === "phone" ? (
            <div className="grid gap-2">
              <Label htmlFor="phone">شماره موبایل</Label>
              <div className="relative">
                <Smartphone
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  autoFocus
                  dir="ltr"
                  placeholder="0912 345 6789"
                  value={formatPhone(phone)}
                  onKeyDown={(event) => {
                    const input = event.currentTarget;
                    const start = input.selectionStart;
                    if (start === null || start !== input.selectionEnd) return;
                    if (
                      event.key === "Backspace" &&
                      input.value[start - 1] === " "
                    )
                      input.setSelectionRange(start - 1, start - 1);
                    if (event.key === "Delete" && input.value[start] === " ")
                      input.setSelectionRange(start + 1, start + 1);
                  }}
                  onChange={(event) => {
                    const input = event.currentTarget;
                    const digits = normalizeDigits(input.value);
                    const prefix = digits && !digits.startsWith("0") ? "0" : "";
                    const next = (prefix + digits).slice(0, 11);
                    const beforeCursor = Math.min(
                      prefix.length +
                        normalizeDigits(
                          input.value.slice(
                            0,
                            input.selectionStart ?? input.value.length,
                          ),
                        ).length,
                      next.length,
                    );
                    const cursor = formatPhone(
                      next.slice(0, beforeCursor),
                    ).length;
                    setPhone(next);
                    requestAnimationFrame(() => {
                      if (document.activeElement === input)
                        input.setSelectionRange(cursor, cursor);
                    });
                    setError("");
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  className="h-12 ps-10 text-base"
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-2">
              <Label htmlFor="code">کد تأیید</Label>
              <Input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                placeholder="------"
                value={code}
                onChange={(event) => {
                  setCode(normalizeDigits(event.target.value).slice(0, 6));
                  setError("");
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "login-error" : "code-note"}
                className="h-12 text-center text-lg tracking-[0.3em]"
              />
              <p id="code-note" className="text-sm text-muted-foreground">
                ورود آزمایشی است؛ هر کد شش رقمی پذیرفته می‌شود و پیامکی ارسال
                نمی‌شود.
              </p>
            </div>
          )}
          {error && (
            <p
              id="login-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="h-12 w-full">
            {step === "phone" ? "ادامه" : "تأیید و ورود"}
          </Button>
          {step === "code" && (
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 w-full"
              onClick={() => {
                setStep("phone");
                setCode("");
                setError("");
              }}
            >
              ویرایش شماره موبایل
            </Button>
          )}
        </form>
      </section>
    </main>
  );
}
