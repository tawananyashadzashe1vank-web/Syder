import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/site/Logo";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSessionUserId } from "@/hooks/use-session";

const NAV = [
  { to: "/about", label: "About" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/services", label: "Services" },
  { to: "/resources-partners", label: "Resources & Partners" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const userId = useSessionUserId();
  const staffLink =
    userId === null
      ? ({ to: "/auth", label: "Staff login" } as const)
      : ({ to: "/dashboard", label: "Dashboard" } as const);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-line bg-ink/90 text-ink-foreground backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ember focus:px-3 focus:py-2 focus:text-ember-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 lg:flex lg:px-8">
        <Link to="/" className="min-w-0 rounded-md" aria-label="SYDER home">
          <Logo />
        </Link>
        <nav className="ml-8 hidden flex-1 items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink-foreground"
              activeProps={{ className: "text-ink-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to={staffLink.to}
            className="rounded-md px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink-foreground"
          >
            {staffLink.label}
          </Link>
          <Link
            to="/"
            hash="choose"
            className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ember-foreground shadow-ember transition-transform hover:-translate-y-0.5"
          >
            Get started
          </Link>
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-ink-line lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="border-ink-line bg-ink text-ink-foreground">
            <SheetTitle className="text-ink-foreground">
              <Logo />
            </SheetTitle>
            <nav className="mt-8 flex flex-col gap-1 px-4" aria-label="Mobile">
              {[...NAV, staffLink].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-3 text-lg text-ink-muted hover:text-ink-foreground"
                  activeProps={{ className: "text-ink-foreground" }}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/"
                hash="choose"
                onClick={() => setOpen(false)}
                className="mt-4 rounded-full bg-ember px-5 py-3 text-center font-semibold text-ember-foreground"
              >
                Get started
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
      <ScrollProgress />
    </header>
  );
}
