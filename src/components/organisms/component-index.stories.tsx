import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ComponentIndex } from "./component-index";
export default {
  title: "Organisms/Component index",
  component: ComponentIndex,
} satisfies Meta<typeof ComponentIndex>;
export const Default: StoryObj<typeof ComponentIndex> = {};
