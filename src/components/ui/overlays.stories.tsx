import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./dropdown-menu";
import { Popover, PopoverTrigger, PopoverContent } from "./popover";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetHeader,
} from "./sheet";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "./select";
import { Tooltip, TooltipTrigger, TooltipContent } from "./tooltip";
import { useDirection } from "./direction";

export default { title: "Molecules/Overlays" } satisfies Meta;
type Story = StoryObj;
export const DialogExample: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>نمایش جزئیات</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>جزئیات سند</DialogTitle>
        <DialogDescription>
          آخرین نسخهٔ سند برای مشاهده آماده است.
        </DialogDescription>
      </DialogContent>
    </Dialog>
  ),
};
export const Menu: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>گزینه‌ها</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>ویرایش</DropdownMenuItem>
        <DropdownMenuItem>بایگانی</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
export const Help: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button>راهنما</Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        تاریخ‌ها بر اساس تقویم هجری شمسی هستند.
      </PopoverContent>
    </Popover>
  ),
};
export const Filters: Story = {
  render: function FiltersSheet() {
    const dir = useDirection();
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button>فیلترها</Button>
        </SheetTrigger>
        <SheetContent side={dir === "rtl" ? "right" : "left"}>
          <SheetHeader>
            <SheetTitle>فیلترها</SheetTitle>
            <SheetDescription>گزینه‌های نمایش اسناد</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    );
  },
};
export const City: Story = {
  render: () => (
    <Select defaultValue="tehran">
      <SelectTrigger aria-label="شهر">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="tehran">تهران</SelectItem>
        <SelectItem value="rasht">رشت</SelectItem>
      </SelectContent>
    </Select>
  ),
};
export const Hint: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button>اطلاعات</Button>
      </TooltipTrigger>
      <TooltipContent>اطلاعات بیشتر دربارهٔ سند</TooltipContent>
    </Tooltip>
  ),
};
