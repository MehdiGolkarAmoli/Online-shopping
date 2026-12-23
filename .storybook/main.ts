import { defineMain } from "@storybook/nextjs-vite/node";

export default defineMain({
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook/nextjs-vite",
  staticDirs: ["../public"],
  async viteFinal(config) {
    const { default: tailwind } = await import("@tailwindcss/vite");
    config.plugins ??= [];
    config.plugins.push(tailwind());
    return config;
  },
});
