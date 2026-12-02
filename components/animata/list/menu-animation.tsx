import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MenuAnimationItem {
  id: string;
  label: string;
}

interface MenuAnimationProps {
  menuItems: (string | MenuAnimationItem)[];
  activeId?: string;
  onSelect?: (id: string) => void;
  className?: string;
  /** Classes for the label text, e.g. a font family and size. */
  labelClassName?: string;
}

export default function MenuAnimation({ menuItems, activeId, onSelect, className, labelClassName }: MenuAnimationProps) {
  const items: MenuAnimationItem[] = menuItems.map((item) =>
    typeof item === "string" ? { id: item, label: item } : item
  );

  return (
    <ul className={cn("flex min-w-fit flex-col overflow-hidden", className)}>
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <li key={item.id}>
            <button
              type="button"
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect?.(item.id)}
              className="group/menu flex w-full items-center gap-2 text-left outline-none"
            >
              {/* Arrow slides in from the left; the label shifts right to make room. */}
              <ArrowRight
                aria-hidden="true"
                strokeWidth={2}
                className={cn(
                  "size-7 shrink-0 -translate-x-full text-[#7C4DFF] opacity-0 transition-all duration-300 ease-out group-hover/menu:translate-x-0 group-hover/menu:opacity-100 group-focus-visible/menu:translate-x-0 group-focus-visible/menu:opacity-100",
                  active && "translate-x-0 opacity-100"
                )}
              />
              <span
                className={cn(
                  "z-10 -translate-x-9 text-[28px] leading-tight text-gray-900 transition-[transform,color] duration-300 ease-out group-hover/menu:translate-x-0 group-hover/menu:text-[#7C4DFF] group-focus-visible/menu:translate-x-0 dark:text-white",
                  active && "translate-x-0 text-[#7C4DFF] dark:text-[#7C4DFF]",
                  labelClassName
                )}
              >
                {item.label}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
