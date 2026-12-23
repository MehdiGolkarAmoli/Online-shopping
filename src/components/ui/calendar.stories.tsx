import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Calendar } from "./calendar";
export default {
  title: "Molecules/Jalali calendar",
  component: Calendar,
} satisfies Meta<typeof Calendar>;
export const Nowruz: StoryObj = {
  render: () => (
    <Calendar mode="single" defaultMonth={new Date("2025-03-21T12:00:00Z")} />
  ),
};
