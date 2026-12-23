import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AccountOverview } from "./account-overview";
import { expect, userEvent, waitFor, within } from "storybook/test";

export default {
  title: "Features/Account/Overview",
  component: AccountOverview,
  parameters: { layout: "fullscreen" },
  args: { serverNow: "2026-12-23T12:00:00Z" },
} satisfies Meta<typeof AccountOverview>;
export const Demo: StoryObj<typeof AccountOverview> = {};

export const Withdraw: StoryObj<typeof AccountOverview> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "برداشت وجه" }),
    );
    const dialog = within(canvasElement.ownerDocument.body);
    await userEvent.type(
      dialog.getByLabelText("شماره کارت آزمایشی"),
      "۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶",
    );
    await expect(dialog.getByLabelText("شماره کارت آزمایشی")).toHaveValue(
      "1234 5678 9012 3456",
    );
    await expect(
      dialog.queryByRole("img", { name: /لوگوی بانک/ }),
    ).not.toBeInTheDocument();
    await userEvent.clear(dialog.getByLabelText("شماره کارت آزمایشی"));
    await userEvent.type(dialog.getByLabelText("شماره کارت آزمایشی"), "۶۰۳۷۹۹");
    await expect(
      dialog.getByRole("img", { name: "لوگوی بانک ملی ایران" }),
    ).toBeInTheDocument();
    await userEvent.clear(dialog.getByLabelText("شماره کارت آزمایشی"));
    await expect(
      dialog.queryByRole("img", { name: /لوگوی بانک/ }),
    ).not.toBeInTheDocument();
    await userEvent.type(dialog.getByLabelText("مبلغ (تومان)"), "1000");
  },
};

export const Deposit: StoryObj<typeof AccountOverview> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: /^افزایش موجودی$/,
      }),
    );
  },
};

export const EditProfile: StoryObj<typeof AccountOverview> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "ویرایش نام و تصویر" }),
    );
    const dialog = within(canvasElement.ownerDocument.body);
    const name = dialog.getByLabelText("نام");
    await userEvent.clear(name);
    await userEvent.type(name, "مریم احمدی");
    await userEvent.click(dialog.getByRole("button", { name: "گربه" }));
    await userEvent.click(dialog.getByRole("button", { name: "ذخیره" }));
    await expect(canvas.getByText("مریم احمدی")).toBeInTheDocument();
  },
};

export const UploadAvatar: StoryObj<typeof AccountOverview> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "ویرایش نام و تصویر" }),
    );
    const dialog = within(canvasElement.ownerDocument.body);
    const bytes = Uint8Array.from(
      atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lS8AAAAASUVORK5CYII=",
      ),
      (c) => c.charCodeAt(0),
    );
    await userEvent.upload(
      dialog.getByLabelText("بارگذاری تصویر"),
      new File([bytes], "avatar.png", { type: "image/png" }),
    );
    await expect(await dialog.findByAltText("تصویر کاربر")).toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "ذخیره" }));
    await expect(canvas.getByAltText("تصویر کاربر")).toBeInTheDocument();
  },
};

export const OversizedAvatar: StoryObj<typeof AccountOverview> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "ویرایش نام و تصویر" }),
    );
    const dialog = within(canvasElement.ownerDocument.body);
    await userEvent.upload(
      dialog.getByLabelText("بارگذاری تصویر"),
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.png", {
        type: "image/png",
      }),
    );
    await expect(
      dialog.getByText("حجم تصویر نباید بیشتر از ۵ مگابایت باشد."),
    ).toBeInTheDocument();
    await expect(dialog.queryByAltText("تصویر کاربر")).not.toBeInTheDocument();
  },
};

export const CropAvatar: StoryObj<typeof AccountOverview> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "ویرایش نام و تصویر" }),
    );
    const dialog = within(canvasElement.ownerDocument.body);
    const bytes = Uint8Array.from(
      atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lS8AAAAASUVORK5CYII=",
      ),
      (c) => c.charCodeAt(0),
    );
    await userEvent.upload(
      dialog.getByLabelText("بارگذاری تصویر"),
      new File([bytes], "avatar.png", { type: "image/png" }),
    );
    await userEvent.click(
      await dialog.findByRole("button", { name: "برش تصویر" }),
    );
    await expect(dialog.getByLabelText("بزرگ‌نمایی")).toBeInTheDocument();
    await userEvent.click(
      dialog.getByRole("button", { name: "انصراف از برش" }),
    );
    await expect(dialog.getByAltText("تصویر کاربر")).toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "برش تصویر" }));
    const apply = dialog.getByRole("button", { name: "اعمال برش" });
    await waitFor(() => expect(apply).toBeEnabled());
    await userEvent.click(apply);
    await expect(dialog.queryByLabelText("بزرگ‌نمایی")).not.toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "ذخیره" }));
    await expect(
      within(canvasElement).getByAltText("تصویر کاربر"),
    ).toBeInTheDocument();
  },
};
