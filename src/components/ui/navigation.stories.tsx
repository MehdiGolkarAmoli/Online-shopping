import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "./pagination";
import { useDirection } from "./direction";
import { getRTLIcon } from "@/lib/rtl-icon";
export default { title: "Molecules/Navigation" } satisfies Meta;
// Show the reading order, link targets and mirrored navigation icons.
function NavigationPreview() {
  const direction = useDirection();

  return (
    <div className="grid gap-8">
      <Breadcrumb aria-label="مسیر صفحه">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#catalog">کتابخانه</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            {getRTLIcon("end", direction)}
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>اجزا</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Pagination aria-label="صفحه‌بندی">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#previous"
              text="قبلی"
              aria-label="صفحهٔ قبلی"
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#next" text="بعدی" aria-label="صفحهٔ بعدی" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
export const ReadingOrder: StoryObj = { render: () => <NavigationPreview /> };
