import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const socials = [
  {
    label: "GitHub — divyanshsood22",
    href: "https://github.com/divyanshsood22",
    Icon: GithubIcon,
  },
  {
    label: "Instagram — @divyanshsood22",
    href: "https://instagram.com/divyanshsood22",
    Icon: InstagramIcon,
  },
  {
    label: "Website — divyanshsood22.github.io",
    href: "https://divyanshsood22.github.io",
    Icon: Globe,
  },
];

export default function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("mx-auto w-full max-w-5xl px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6", className)}>
      <div className="gold-rule opacity-50" />
      <div className="mt-6 flex flex-col items-center gap-4">
        <div className="flex items-center gap-3">
          {socials.map(({ label, href, Icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="flex size-10 items-center justify-center rounded-full border border-border/80 bg-card/80 text-muted-foreground shadow-lux transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-soft/70 hover:text-gold"
            >
              <Icon className="size-[18px]" />
            </a>
          ))}
        </div>
        <p className="text-center text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
          Made by Divyansh Sood
        </p>
      </div>
    </footer>
  );
}
