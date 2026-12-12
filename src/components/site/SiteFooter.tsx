import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/site/Logo";

const GROUPS = [
  {
    title: "SYDER",
    links: [
      { to: "/about", label: "About" },
      { to: "/how-it-works", label: "How it works" },
      { to: "/services", label: "Services" },
      { to: "/team", label: "Leadership" },
    ],
  },
  {
    title: "Take part",
    links: [
      { to: "/skilled-individuals", label: "For skilled individuals" },
      { to: "/customers", label: "For customers & corporations" },
      { to: "/resources-partners", label: "Resources & partners" },
      { to: "/auth", label: "Staff login" },
    ],
  },
  {
    title: "Help & trust",
    links: [
      { to: "/contact", label: "Contact & FAQ" },
      { to: "/feedback", label: "Feedback & complaints" },
      { to: "/legal", label: "Privacy, terms & accessibility" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[1.3fr_2fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-ink-muted">
            The Resource Activation Network. Activating the world's unused potential.
          </p>
        </div>
        <div className="grid gap-10 sm:grid-cols-3">
          {GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="eyebrow text-ember">{group.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-ink-muted transition-colors hover:text-ink-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-ink-line">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-ink-muted lg:px-8">
          SYDER coordinates introductions and projects after staff review. Registering or
          submitting a request is not a promise of work or a confirmed booking.
        </p>
      </div>
    </footer>
  );
}
