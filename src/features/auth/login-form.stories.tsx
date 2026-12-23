import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LoginForm } from "./login-form";
import { expect, userEvent, within } from "storybook/test";

export default {
  title: "Features/Auth/Login",
  component: LoginForm,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof LoginForm>;
export const Default: StoryObj<typeof LoginForm> = {};

export const NumericInput: StoryObj<typeof LoginForm> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const phone = canvas.getByLabelText("شماره موبایل");
    await userEvent.type(phone, "۹۱۲abc۳۴۵۶۷۸۹");
    await expect(phone).toHaveValue("0912 345 6789");
    await userEvent.click(canvas.getByRole("button", { name: "ادامه" }));
    const code = canvas.getByLabelText("کد تأیید");
    await userEvent.type(code, "۱۲a۳۴۵۶");
    await expect(code).toHaveValue("123456");
  },
};
