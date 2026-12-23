import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LabeledInput } from "./labeled-input";
const meta = {
  title: "Molecules/Labeled input",
  component: LabeledInput,
  args: { label: "نام نمایشی", placeholder: "سارا رضایی", error: "" },
} satisfies Meta<typeof LabeledInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Invalid: Story = { args: { error: "نام نمایشی را وارد کنید." } };
