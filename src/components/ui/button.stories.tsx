import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LoaderCircle } from "lucide-react";
import { Button } from "./button";

const meta = {
  title: "Atoms/Button",
  component: Button,
  args: {
    children: "ذخیره",
    variant: "default",
    size: "default",
    disabled: false,
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "secondary",
        "outline",
        "ghost",
        "destructive",
        "link",
      ],
    },
    size: { control: "select", options: ["xs", "sm", "default", "lg"] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = {
  render: (args) => (
    <Button {...args} disabled aria-busy="true">
      <LoaderCircle
        aria-hidden
        className="animate-spin motion-reduce:animate-none"
      />
      در حال ذخیره
    </Button>
  ),
};
