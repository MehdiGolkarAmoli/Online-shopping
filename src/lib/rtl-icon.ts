import { createElement } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Choose the physical arrow that points toward the logical destination.
export function getRTLIcon(
  toward: "start" | "end",
  dir: "rtl" | "ltr" = "rtl",
) {
  return createElement(
    (toward === "end") === (dir === "rtl") ? ArrowLeft : ArrowRight,
    { "aria-hidden": true },
  );
}
