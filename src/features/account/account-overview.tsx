"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { UserRound, Cat, Bird, Wallet, Pencil, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCardBank } from "./card-bank";
import { AvatarCrop } from "./avatar-crop";
import "iranianbanklogos/dist/ibl.css";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Avatar = "person" | "cat" | "bird";
type Transaction = {
  kind: "deposit" | "withdraw";
  amount: number;
  date: string | null;
};
type Profile = {
  name: string;
  avatar: Avatar;
  avatarImage?: string;
  balance: number;
  transactions: Transaction[];
};
type Mode = "edit" | "add" | "deposit" | "withdraw" | null;
const icons = { person: UserRound, cat: Cat, bird: Bird };
const labels = { person: "شخص", cat: "گربه", bird: "پرنده" };
const money = new Intl.NumberFormat("fa-IR");

// Render relative days and omit the year when it matches the server's Jalali year.
function transactionDate(date: string | null, serverNow: string) {
  if (!date) return "همین حالا";
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const elapsed =
    (Date.parse(day.format(new Date(serverNow))) -
      Date.parse(day.format(new Date(date)))) /
    86400000;
  if (elapsed === 0) return "امروز";
  if (elapsed === 1) return "دیروز";
  const year = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
  });
  const sameYear =
    year.format(new Date(date)) === year.format(new Date(serverNow));
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(new Date(date));
}

// Render a selectable profile icon.
function AvatarIcon({ avatar, image }: { avatar: Avatar; image?: string }) {
  const Icon = icons[avatar];
  return (
    <div className="flex size-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-md">
      {image ? (
        /* Local data URL, shown only for the current demo session. */
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt="تصویر کاربر"
          className="size-full rounded-3xl object-cover"
        />
      ) : (
        <Icon aria-hidden="true" className="size-10" strokeWidth={1.6} />
      )}
    </div>
  );
}

// Keep example profiles and simulated transactions in the current page session.
export function AccountOverview({ serverNow }: { serverNow: string }) {
  const [profiles, setProfiles] = useState<Profile[]>([
    {
      name: "سارا رضایی",
      avatar: "person",
      balance: 8000000,
      transactions: [
        { kind: "withdraw", amount: 2000000, date: "2026-10-12T10:00:00Z" },
        { kind: "deposit", amount: 10000000, date: "2026-05-04T10:00:00Z" },
        { kind: "withdraw", amount: 5000000, date: "2025-12-02T10:00:00Z" },
        { kind: "deposit", amount: 5000000, date: "2025-12-01T10:00:00Z" },
      ],
    },
  ]);
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<Mode>(null);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<Avatar>("person");
  const [avatarImage, setAvatarImage] = useState<string | undefined>();
  const [cropping, setCropping] = useState(false);
  const [uploading, setUploading] = useState(false);
  const uploadVersion = useRef(0);
  const [amount, setAmount] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const cardBank = getCardBank(cardNumber);
  const [error, setError] = useState("");
  const profile = profiles[selected];

  // Initialize the form for the chosen action.
  function openDialog(next: Exclude<Mode, null>) {
    setName(next === "edit" ? profile.name : "");
    setAvatar(next === "edit" ? profile.avatar : "person");
    uploadVersion.current++;
    setUploading(false);
    setCropping(false);
    setAvatarImage(next === "edit" ? profile.avatarImage : undefined);
    setAmount("");
    setCardNumber("");
    setError("");
    setMode(next);
  }

  // Apply validated changes to the demo profile or wallet.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "edit" || mode === "add") {
      const cleanName = name.trim();
      if (!cleanName) {
        setError("نام را وارد کنید.");
        return;
      }
      if (mode === "add") {
        setProfiles([
          ...profiles,
          {
            name: cleanName,
            avatar,
            avatarImage,
            balance: 0,
            transactions: [],
          },
        ]);
        setSelected(profiles.length);
      } else {
        setProfiles(
          profiles.map((item, index) =>
            index === selected
              ? { ...item, name: cleanName, avatar, avatarImage }
              : item,
          ),
        );
      }
    } else if (mode === "deposit" || mode === "withdraw") {
      const rial = Number(amount) * 10;
      if (
        !amount ||
        !Number.isSafeInteger(rial) ||
        rial <= 0 ||
        !Number.isSafeInteger(profile.balance + rial)
      ) {
        setError("مبلغ معتبر وارد کنید.");
        return;
      }
      if (mode === "withdraw" && rial > profile.balance) {
        setError("موجودی آزمایشی کافی نیست.");
        return;
      }
      if (mode === "withdraw" && !/^\d{16}$/.test(cardNumber)) {
        setError("شماره کارت آزمایشی باید ۱۶ رقم باشد.");
        return;
      }
      setProfiles(
        profiles.map((item, index) =>
          index === selected
            ? {
                ...item,
                balance: item.balance + (mode === "deposit" ? rial : -rial),
                transactions: [
                  { kind: mode, amount: rial, date: null },
                  ...item.transactions,
                ],
              }
            : item,
        ),
      );
    }
    setCardNumber("");
    setMode(null);
  }

  // Read an image locally and convert TIFF to a browser-displayable PNG.
  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const version = ++uploadVersion.current;
    setCropping(false);
    if (file.size > 5 * 1024 * 1024) {
      setUploading(false);
      setError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      return;
    }
    if (!/\.(png|jpe?g|tiff?)$/i.test(file.name)) {
      setUploading(false);
      setError("تصویر PNG، JPG یا TIFF با حجم حداکثر ۵ مگابایت انتخاب کنید.");
      return;
    }
    setError("");
    setUploading(true);
    try {
      let source: string;
      if (/\.tiff?$/i.test(file.name)) {
        const tiff = await import("utif");
        const buffer = await file.arrayBuffer();
        const [frame] = tiff.decode(buffer);
        const width = Array.isArray(frame?.t256) ? Number(frame.t256[0]) : 0;
        const height = Array.isArray(frame?.t257) ? Number(frame.t257[0]) : 0;
        if (!frame || !width || !height || width * height > 16000000)
          throw new Error("Invalid image dimensions");
        tiff.decodeImage(buffer, frame);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas unavailable");
        const image = context.createImageData(width, height);
        image.data.set(tiff.toRGBA8(frame));
        context.putImageData(image, 0, 0);
        source = canvas.toDataURL("image/png");
      } else {
        source = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            typeof reader.result === "string"
              ? resolve(reader.result)
              : reject();
          reader.onerror = () => reject();
          reader.readAsDataURL(file);
        });
      }
      const image = new window.Image();
      image.src = source;
      await image.decode();
      if (uploadVersion.current === version) setAvatarImage(source);
    } catch {
      if (uploadVersion.current === version)
        setError("تصویر قابل نمایش نیست. فایل دیگری انتخاب کنید.");
    } finally {
      if (uploadVersion.current === version) setUploading(false);
    }
  }

  const title =
    mode === "edit"
      ? "ویرایش کاربر"
      : mode === "add"
        ? "افزودن کاربر آزمایشی"
        : mode === "deposit"
          ? "افزایش موجودی آزمایشی"
          : "برداشت آزمایشی";
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <header className="mb-8">
        <h1 className="text-2xl font-bold sm:text-3xl">حساب کاربری</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          اطلاعات حساب و کیف پول شما
        </p>
      </header>
      <p
        role="status"
        className="mb-6 rounded-lg border bg-muted/40 p-4 text-sm leading-7 text-muted-foreground"
      >
        این صفحه آزمایشی است. اطلاعات تنها تا زمان باز بودن صفحه نگهداری می‌شوند
        و هیچ پرداخت یا برداشت واقعی انجام نمی‌شود.
      </p>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>اطلاعات کاربری</CardTitle>
            <CardDescription>نام و تصویر حساب آزمایشی</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="flex items-center gap-4">
              <AvatarIcon avatar={profile.avatar} image={profile.avatarImage} />
              <div>
                <p className="text-lg font-semibold">{profile.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  کاربر آزمایشی
                </p>
              </div>
            </div>
            {profiles.length > 1 && (
              <div className="grid gap-2">
                <Label htmlFor="profile">انتخاب کاربر آزمایشی</Label>
                <Select
                  value={String(selected)}
                  onValueChange={(value) => setSelected(Number(value))}
                >
                  <SelectTrigger id="profile" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {profiles.map((item, index) => (
                      <SelectItem key={index} value={String(index)}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => openDialog("edit")}>
                <Pencil aria-hidden="true" />
                ویرایش نام و تصویر
              </Button>
              <Button variant="outline" onClick={() => openDialog("add")}>
                <UserPlus aria-hidden="true" />
                افزودن کاربر
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet aria-hidden="true" className="size-5" />
              کیف پول آزمایشی
            </CardTitle>
            <CardDescription>موجودی نمایشی</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {money.format(profile.balance / 10)}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                تومان
              </span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              این مبلغ واقعی نیست.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={() => openDialog("deposit")}>
                افزایش موجودی
              </Button>
              <Button variant="outline" onClick={() => openDialog("withdraw")}>
                برداشت وجه
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>تراکنش‌های آزمایشی</CardTitle>
            <CardDescription>
              نمونه تراکنش‌ها و فعالیت‌های این نشست
            </CardDescription>
          </CardHeader>
          <CardContent>
            {profile.transactions.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                هنوز تراکنشی ثبت نشده است.
              </p>
            ) : (
              <ul className="divide-y">
                {profile.transactions.map((transaction, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-4 py-4 text-sm"
                  >
                    <div>
                      <span>
                        {transaction.kind === "deposit"
                          ? "افزایش موجودی آزمایشی"
                          : "برداشت آزمایشی"}
                      </span>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {transactionDate(transaction.date, serverNow)}
                      </p>
                    </div>
                    <bdi
                      className={
                        transaction.kind === "deposit"
                          ? "font-medium text-green-700 dark:text-green-400"
                          : "font-medium text-red-700 dark:text-red-400"
                      }
                    >
                      <span
                        dir="ltr"
                        className="inline-flex items-center gap-1"
                      >
                        <span>
                          {transaction.kind === "deposit" ? "+" : "−"}
                        </span>
                        <span>{money.format(transaction.amount / 10)}</span>
                      </span>{" "}
                      تومان
                    </bdi>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
      <Dialog
        open={mode !== null}
        onOpenChange={(open) => {
          if (!open) {
            uploadVersion.current++;
            setUploading(false);
            setCropping(false);
            setCardNumber("");
            setMode(null);
          }
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {mode === "edit" || mode === "add"
                ? "نام و آواتار دلخواه را انتخاب کنید."
                : mode === "withdraw"
                  ? "این برداشت آزمایشی است. از شماره کارت واقعی استفاده نکنید."
                  : "این عملیات فقط یک شبیه‌سازی است و پول واقعی جابه‌جا نمی‌شود."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            {mode === "edit" || mode === "add" ? (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="profile-name">نام</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setError("");
                    }}
                    maxLength={60}
                    autoFocus
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "account-error" : undefined}
                  />
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">آواتار</legend>
                  <div className="flex gap-2">
                    {(Object.keys(icons) as Avatar[]).map((choice) => {
                      const Icon = icons[choice];
                      return (
                        <Button
                          key={choice}
                          type="button"
                          size="icon-lg"
                          variant={
                            !avatarImage && avatar === choice
                              ? "default"
                              : "outline"
                          }
                          aria-label={labels[choice]}
                          aria-pressed={!avatarImage && avatar === choice}
                          onClick={() => {
                            uploadVersion.current++;
                            setUploading(false);
                            setCropping(false);
                            setAvatarImage(undefined);
                            setAvatar(choice);
                            setError("");
                          }}
                        >
                          <Icon aria-hidden="true" />
                        </Button>
                      );
                    })}
                  </div>
                </fieldset>
                <div className="grid gap-2">
                  <Label htmlFor="avatar-file">بارگذاری تصویر</Label>
                  <Input
                    id="avatar-file"
                    type="file"
                    accept=".png,.jpg,.jpeg,.tif,.tiff,image/png,image/jpeg,image/tiff"
                    onChange={uploadAvatar}
                    aria-describedby={
                      error ? "avatar-hint account-error" : "avatar-hint"
                    }
                  />
                  <p id="avatar-hint" className="text-xs text-muted-foreground">
                    PNG، JPG یا TIFF؛ حداکثر ۵ مگابایت
                  </p>
                  {avatarImage && (
                    <>
                      <AvatarIcon avatar={avatar} image={avatarImage} />
                      {cropping ? (
                        <AvatarCrop
                          source={avatarImage}
                          onApply={(image) => {
                            setAvatarImage(image);
                            setCropping(false);
                          }}
                          onCancel={() => setCropping(false)}
                        />
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setCropping(true)}
                        >
                          برش تصویر
                        </Button>
                      )}
                    </>
                  )}{" "}
                  {uploading && (
                    <p role="status" className="text-sm">
                      در حال بارگذاری تصویر…
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="grid gap-4">
                {mode === "withdraw" && (
                  <div className="grid gap-2">
                    <Label htmlFor="card-number">شماره کارت آزمایشی</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        dir="ltr"
                        placeholder="0000 0000 0000 0000"
                        value={cardNumber.replace(/(\d{4})(?=\d)/g, "$1 ")}
                        onChange={(event) => {
                          setCardNumber(
                            event.target.value
                              .replace(/[۰-۹٠-٩]/g, (digit) =>
                                String(
                                  digit.charCodeAt(0) -
                                    (digit.charCodeAt(0) >= 0x6f0
                                      ? 0x6f0
                                      : 0x660),
                                ),
                              )
                              .replace(/[^0-9]/g, "")
                              .slice(0, 16),
                          );
                          setError("");
                        }}
                        aria-invalid={
                          Boolean(error) && !/^\d{16}$/.test(cardNumber)
                        }
                        aria-describedby="card-hint"
                      />
                      {cardBank && (
                        <span
                          className={`ibl32 ibl-${cardBank.logo} shrink-0 rounded-sm`}
                          role="img"
                          aria-label={`لوگوی ${cardBank.name}`}
                        />
                      )}
                    </div>
                    <p role="status" className="text-xs text-muted-foreground">
                      {cardBank?.name ?? ""}
                    </p>
                    <p id="card-hint" className="text-xs text-muted-foreground">
                      شماره کارت صرفاً برای نمایش است و ذخیره یا ارسال نمی‌شود.
                    </p>
                  </div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="amount">مبلغ (تومان)</Label>
                  <Input
                    id="amount"
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={amount.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    onChange={(event) => {
                      setAmount(
                        event.target.value
                          .replace(/[۰-۹٠-٩]/g, (digit) =>
                            String(
                              digit.charCodeAt(0) -
                                (digit.charCodeAt(0) >= 0x6f0 ? 0x6f0 : 0x660),
                            ),
                          )
                          .replace(/[^0-9]/g, ""),
                      );
                      setError("");
                    }}
                    autoFocus
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "account-error" : undefined}
                  />
                </div>
              </div>
            )}
            {error && (
              <p
                id="account-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={uploading || cropping}
            >
              {mode === "edit" || mode === "add" ? "ذخیره" : "ثبت آزمایشی"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
