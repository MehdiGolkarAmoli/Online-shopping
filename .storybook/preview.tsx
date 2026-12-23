import { definePreview } from "@storybook/nextjs-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { useLayoutEffect, type ReactNode } from "react";
import { DirectionProvider } from "../src/components/ui/direction";
import { TooltipProvider } from "../src/components/ui/tooltip";
import "../src/app/globals.css";

// Apply toolbar selections to the iframe document so portals share its theme.
function PreviewFrame({
  dir,
  dark,
  children,
}: {
  dir: "rtl" | "ltr";
  dark: boolean;
  children: ReactNode;
}) {
  useLayoutEffect(() => {
    document.documentElement.lang = "fa";
    document.documentElement.dir = dir;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [dir, dark]);
  return (
    <DirectionProvider dir={dir}>
      <TooltipProvider>{children}</TooltipProvider>
    </DirectionProvider>
  );
}
export default definePreview({
  addons: [addonA11y(), addonDocs()],
  tags: ["autodocs"],
  globalTypes: {
    direction: {
      toolbar: {
        title: "Direction",
        items: ["rtl", "ltr"],
        dynamicTitle: true,
      },
    },
    theme: {
      toolbar: { title: "Theme", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { direction: "rtl", theme: "light" },
  parameters: {
    layout: "padded",
    a11y: { test: "error" },
    controls: { expanded: true },
  },
  decorators: [
    (Story, context) => (
      <PreviewFrame
        dir={context.globals.direction === "ltr" ? "ltr" : "rtl"}
        dark={context.globals.theme === "dark"}
      >
        <Story />
      </PreviewFrame>
    ),
  ],
});
