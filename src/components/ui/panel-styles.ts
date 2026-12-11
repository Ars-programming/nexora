/** Shared by every floating panel: menus, selects, and popovers. */
export const panelStyles =
  "border-border bg-surface-1 text-fg data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out z-50 rounded-md border shadow-md outline-none";

export const menuItemStyles =
  "relative flex min-h-8 cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1.5 text-base outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
