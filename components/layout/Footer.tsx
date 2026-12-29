import Link from "next/link";
import Image from "next/image";
import { Instagram, Mail } from "lucide-react";
import { SITE, COPY } from "@/lib/config/site";

const FOOTER_LINKS = {
  lists: [
    { label: "Gyms",                href: "/top-100-gyms" },
    { label: "Recovery Spaces",     href: "/top-100-recovery-spaces" },
    { label: "Fitness Influencers", href: "/top-100-fitness-influencers" },
    { label: "Online Coaches",      href: "/top-100-online-fitness-coaches" },
    { label: "Run Clubs",           href: "/top-100-run-clubs" },
    { label: "Nutritionists",       href: "/top-100-nutritionists" },
    { label: "Health Food Stores",  href: "/top-100-health-food-stores" },
  ],
  magazine: [
    { label: "The Journal",              href: "/community" },
    { label: "The FitBodega 100",        href: "/top-100" },
    { label: "What Brands Pay Creators", href: "/brands-that-pay-fitness-creators" },
    { label: "Vancouver 50",             href: "/top-50-fitness-influencers-vancouver" },
    { label: "The Directory",            href: "/directory" },
    { label: "About",                    href: "/about" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Use",   href: "/terms" },
  ],
};

/**
 * Footer — Level 1 tonal shift from the page void. No divider lines;
 * whitespace and surface contrast do the sectioning.
 */
export default function Footer() {
  return (
    <footer className="bg-surface-low">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
        <div className="flex flex-col lg:flex-row lg:justify-between gap-14">

          {/* Brand */}
          <div className="lg:max-w-sm">
            <Link href="/" className="inline-block mb-5">
              <Image
                src={SITE.logo}
                alt={SITE.name}
                width={170}
                height={24}
                className="h-5 w-auto object-contain"
              />
            </Link>
            <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-8">
              {COPY.footer.tagline}
            </p>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex items-center gap-2 font-sans text-xs text-on-surface-variant hover:text-on-surface transition-colors duration-300"
            >
              <Mail size={12} />
              {SITE.email}
            </a>
            {/* The one way to ask for a listing since the directory closed (2026-12-28): an email, added by hand. */}
            <p className="font-sans text-xs text-on-surface-variant/70 leading-relaxed mt-4 max-w-xs">
              Run a gym, studio or recovery space?{" "}
              <Link href="/directory#add" className="underline underline-offset-2 hover:text-on-surface transition-colors duration-300">
                Email us for a free listing.
              </Link>
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-2 mt-7">
              <SocialLink href={SITE.social.instagram} aria="Instagram — FitBodega Shop">
                <Instagram size={15} />
              </SocialLink>
              <SocialLink href={SITE.social.tiktok} aria="TikTok — FitBodega Shop">
                {/* lucide has no TikTok glyph; inline SVG sized to match */}
                <svg
                  width={15}
                  height={15}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </SocialLink>
              <SocialLink href={SITE.social.instagramSports} aria="Instagram — FitBodega Vancouver FC">
                <Instagram size={15} />
              </SocialLink>
            </div>
          </div>

          {/* Link columns */}
          <div className="flex gap-20">
            <div>
              <h4 className="font-sans text-label-sm uppercase text-on-surface-variant mb-6">
                The Magazine
              </h4>
              <ul className="space-y-3.5">
                {FOOTER_LINKS.magazine.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="/feed.xml"
                    className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors duration-300"
                  >
                    RSS feed
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-sans text-label-sm uppercase text-on-surface-variant mb-6">
                <Link
                  href="/top-100"
                  className="hover:text-on-surface transition-colors duration-300"
                >
                  Top 100
                </Link>
              </h4>
              <ul className="space-y-3.5">
                {FOOTER_LINKS.lists.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar — deeper tonal step, no divider line */}
        <div className="mt-20 -mx-6 lg:-mx-8 px-6 lg:px-8 py-6 bg-bg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center sm:items-start gap-1">
            <p className="font-sans text-xs text-on-surface-variant/70">
              © {new Date().getFullYear()} FitBodega. All rights reserved.
            </p>
            {/* Credit line, his call 2026-12-07: "Built by Alejandro Arce. Want this for your business?" (replaces the 2026-07-24 no-byline rule for this one line) */}
            <a href="https://alejandroarce.com/marketing/?utm_source=fitbodega&utm_medium=footer&utm_campaign=built-by" className="font-sans text-xs text-on-surface-variant/70 underline underline-offset-2 hover:text-on-surface transition-colors duration-300">
              Built by Alejandro Arce. Want this for your business?
            </a>
          </div>
          <div className="flex items-center gap-6">
            {FOOTER_LINKS.legal.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="font-sans text-xs text-on-surface-variant/70 hover:text-on-surface transition-colors duration-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ href, aria, children }: { href: string; aria: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={aria}
      className="flex items-center justify-center w-9 h-9 bg-surface-card text-on-surface-variant hover:text-primary-on hover:bg-primary transition-all duration-300"
    >
      {children}
    </a>
  );
}
