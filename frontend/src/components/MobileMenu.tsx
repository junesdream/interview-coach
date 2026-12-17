import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { secondaryButtonClass } from "@/lib/ui";

// Hamburger button (small screens). Opens the sidebar content from the left.
export default function MobileMenu({ children }: { children: React.ReactNode }) {
  return (
    <Sheet>
      <SheetTrigger
        className={`${secondaryButtonClass} flex size-11 items-center justify-center px-0`}
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="textured overflow-y-auto data-[side=left]:w-80 data-[side=left]:max-w-[85vw] data-[side=left]:sm:max-w-80">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
}
