# Persian and bidirectional components

The application starts in Persian with a right-to-left document and Radix direction provider. Storybook uses the same CSS and font. Its Direction and Theme toolbar controls also update the preview document, including portaled content.

The official initializer ran with `init --rtl --preset nova --base radix`. Keep `rtl: true` and `radix-nova` in components.json. Add a primitive with `npx shadcn add <name>` from the project root. Review the diff before overwriting local changes.

Use logical start/end placement and spacing. Pass the current direction to dialog, menu, select, sheet, tooltip and popover content. Radix DropdownMenu accepts dir on the root and propagates it to its portaled content. Logical animation utilities need the direction on the portaled element. Sheet placement is physical in some registry versions, so resolve its opening side from the reading direction. Use getRTLIcon for custom directional arrows and avoid flipping them a second time. Isolate mixed identifiers in bdi.

Use the Persian DayPicker adapter with a Saturday week start for Jalali calendars. A translated Gregorian calendar is insufficient. Verify previous/next navigation, focus order and month labels in both directions. After regenerating, check the calendar adapter and the navigation and portal stories before accepting changes.
