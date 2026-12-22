import type { Metadata } from "next";
import { SITE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE.name}. Learn how we collect, use, and protect your personal information.`,
  alternates: { canonical: `${SITE.url}/privacy` },
};

const LAST_UPDATED = "December 21, 2026";

export default function PrivacyPage() {
  return (
    <div className="bg-bg min-h-screen">
      {/* Header */}
      <section className="pt-32 pb-12 bg-bg">
        <div className="max-w-3xl mx-auto px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary">Legal</p>
          </div>
          <h1 className="font-serif text-display-sm uppercase text-on-surface mb-3">
            Privacy Policy
          </h1>
          <p className="font-sans text-sm text-on-surface-variant">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="pb-24">
        <div className="max-w-3xl mx-auto px-6 lg:px-8">
          <div className="bg-surface-card p-8 lg:p-12 space-y-10 font-sans text-sm text-on-surface-variant leading-relaxed">

            <LegalSection title="1. Introduction">
              <p>
                {SITE.name} is operated by 1428093 B.C. LTD., a British Columbia company (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;). We operate {SITE.url}. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website.
              </p>
              <p>
                By using the site, you agree to the collection and use of information in accordance with this policy. If you have questions, contact us at{" "}
                <a href={`mailto:${SITE.email}`} className="text-primary hover:underline">
                  {SITE.email}
                </a>.
              </p>
            </LegalSection>

            <LegalSection title="2. Information We Collect">
              <p>
                {SITE.name} is a magazine. It has no accounts, no forms and no payments, so we do not ask you for personal information to read it.
              </p>
              <p>We collect information automatically, including:</p>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
                <li>Log data (IP address, browser type, pages visited, time spent)</li>
                <li>Cookies and similar tracking technologies used for analytics</li>
                <li>Device information</li>
              </ul>
              <p className="mt-4">
                If you write to us by email, we receive your email address and whatever you put in the message.
              </p>
            </LegalSection>

            <LegalSection title="3. How We Use Your Information">
              <p>We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
                <li>Run, maintain, and improve the site</li>
                <li>Understand which pages are read and how visitors find them</li>
                <li>Answer the emails you send us, including correction requests</li>
                <li>Comply with legal obligations</li>
              </ul>
            </LegalSection>

            <LegalSection title="4. Sharing of Information">
              <p>We do not sell your personal information. We may share information with:</p>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
                <li>Vercel, which hosts the site</li>
                <li>Google Analytics, which helps us understand how the site is used</li>
                <li>Law enforcement or legal processes when required by law</li>
              </ul>
              <p className="mt-4">
                <strong className="text-on-surface">People and businesses named in our rankings and articles.</strong> The FitBodega 100 lists and the Journal name people and businesses using information they have made public. If you are named and something is wrong, or you want an entry changed or removed, write to{" "}
                <a href={`mailto:${SITE.email}`} className="text-primary hover:underline">
                  {SITE.email}
                </a>.
              </p>
            </LegalSection>

            <LegalSection title="5. Records From Before December 2026">
              <p>
                Until December 2026 this site offered accounts, business listings, a newsletter, and a weekly deals email. Those services are closed, and the site no longer collects that information.
              </p>
              <p>
                We keep a backup of the records from that time. You can ask what we hold about you, or ask us to delete it, by contacting us at{" "}
                <a href={`mailto:${SITE.email}`} className="text-primary hover:underline">
                  {SITE.email}
                </a>.
              </p>
            </LegalSection>

            <LegalSection title="6. Cookies">
              <p>
                We use analytics cookies to understand how visitors use the site, and the site may store a cookie that remembers your language. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. The site works without them.
              </p>
            </LegalSection>

            <LegalSection title="7. Your Rights">
              <p>Depending on your location, you may have the right to:</p>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
                <li>Access the personal information we hold about you</li>
                <li>Correct inaccurate personal information</li>
                <li>Request deletion of your personal information</li>
                <li>Object to our processing of your personal information</li>
                <li>Withdraw consent at any time (where processing is based on consent)</li>
              </ul>
              <p className="mt-4">
                To exercise these rights, contact us at{" "}
                <a href={`mailto:${SITE.email}`} className="text-primary hover:underline">
                  {SITE.email}
                </a>.
              </p>
            </LegalSection>

            <LegalSection title="8. Security">
              <p>
                We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure.
              </p>
            </LegalSection>

            <LegalSection title="9. Children's Privacy">
              <p>
                The site is not directed to children under 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us immediately.
              </p>
            </LegalSection>

            <LegalSection title="10. Changes to This Policy">
              <p>
                We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the new policy on this page and updating the &ldquo;Last Updated&rdquo; date. Your continued use of the site after any changes constitutes your acceptance of the new policy.
              </p>
            </LegalSection>

            <LegalSection title="11. Contact Us">
              <p>
                If you have questions or concerns about this Privacy Policy, please contact us:
              </p>
              <div className="mt-3 space-y-1">
                <p className="font-semibold text-on-surface">1428093 B.C. LTD.</p>
                <p className="font-semibold text-on-surface">{SITE.name}</p>
                <p>
                  <a href={`mailto:${SITE.email}`} className="text-primary hover:underline">
                    {SITE.email}
                  </a>
                </p>
                <p>
                  <a href={SITE.url} className="text-primary hover:underline">
                    {SITE.url}
                  </a>
                </p>
              </div>
            </LegalSection>

          </div>
        </div>
      </section>
    </div>
  );
}

function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-serif text-lg font-extrabold uppercase tracking-tight text-on-surface mb-4">
        {title}
      </h2>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}
