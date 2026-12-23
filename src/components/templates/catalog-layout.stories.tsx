import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CatalogLayout } from "./catalog-layout";
import { ComponentIndex } from "../organisms/component-index";
export default {
  title: "Templates/Catalog",
  component: CatalogLayout,
} satisfies Meta<typeof CatalogLayout>;
export const Catalog: StoryObj<typeof CatalogLayout> = {
  args: { title: "کتابخانهٔ اجزای رابط", children: <ComponentIndex /> },
};
