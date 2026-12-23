# Persian frontend foundation

The project uses the Next.js App Router, React, strict TypeScript, Tailwind CSS and npm. Run these commands from this directory. On Windows PowerShell use npm.cmd or npx.cmd when script execution is restricted.

| Command                                   | Purpose                                   |
| ----------------------------------------- | ----------------------------------------- |
| `npm ci`                                  | Install the locked dependencies           |
| `npm run dev`                             | Start the app                             |
| `npm run storybook`                       | Explore stories on port 6006              |
| `npm run build-storybook`                 | Export a static Storybook                 |
| `npm run typecheck`                       | Generate route types and check TypeScript |
| `npm run lint`                            | Check application and story code          |
| `npm run format:check` / `npm run format` | Check or apply formatting                 |
| `npm run build` / `npm start`             | Build and serve the production app        |

## Component architecture

Routes in src/app compose templates and organisms. The catalog template owns page spacing. The component index organism combines a sample form field and a table. Molecules combine primitives for a single task, such as connecting an input to its label and validation message. Atoms add small project-specific semantics, such as isolated Persian numbers. Generated shadcn primitives live in src/components/ui and can be used directly at any layer. Keep imports pointing toward smaller building blocks. Place future domain components and business logic under src/features/<domain> and introduce shared hooks only when needed.

## RTL and themes

The app and Storybook import src/app/globals.css for the shared color, radius, typography and theme tokens. Vazirmatn is bundled locally. The app follows the system theme. In Storybook, use the Direction and Theme controls and the viewport toolbar to inspect layouts. Persian RTL is the default. See [the RTL guide](docs/rtl-shadcn.md) for generation, portal, icon and calendar conventions.

## Adding components and stories

Run `npx shadcn add <name>` in this directory. Review generated classes and test portal alignment in both directions. Place a typed *.stories.tsx alongside the component, export a CSF meta object and named states, and use Atoms/, Molecules/, Organisms/, Templates/ or Features/<domain>/ as appropriate. Use Persian copy and controls for meaningful variants. Inspect the accessibility panel, keyboard behavior and narrow viewports before shipping a change.
