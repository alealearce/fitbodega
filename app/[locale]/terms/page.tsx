import type { Metadata } from "next";
import { SITE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of Use for ${SITE.name}. Please read these terms carefully before using our services.`,
  alternates: { canonical: `${SITE.url}/terms` },
};

const LAST_UPDATED = "December 21, 2026";

export default function TermsPage() {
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
            Terms of Use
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

            <LegalSection title="1. Acceptance of Terms">
              <p>
                {SITE.name} is operated by 1428093 B.C. LTD., a British Columbia company (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;). By accessing or using {SITE.name} at {SITE.url}, you agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use the site.
              </p>
              <p>
                We reserve the right to modify these terms at any time. Continued use of the site after changes constitutes your acceptance of the new terms.
              </p>
            </LegalSection>

            <LegalSection title="2. What We Are, and What We Are Not">
              <p>
                {SITE.name} is a magazine about fitness and recovery. We publish rankings (the FitBodega 100), articles (The Journal), and reports built from public information. The site has no accounts, no listings to buy, and nothing for sale.
              </p>
              <p>
                <strong className="text-on-surface">We are a publisher only.</strong> We are not a party to any interaction, booking, membership, purchase, training program, treatment, brand deal, or other engagement between you and any person or business named on this site. Anything you enter into with them is solely between you and them, on their own terms. We do not operate, own, inspect, supervise, or control any business we write about.
              </p>
              <p>
                We reserve the right to modify, suspend, or discontinue any part of the site at any time without notice.
              </p>
            </LegalSection>

            <LegalSection title="3. Rankings, Articles and Reports">
              <p>
                Our rankings are our opinion. We score people and businesses from information they have made public, at a point in time, using the method described on each list. A place on a list, or a mention in an article, is not an endorsement, recommendation, certification, or guarantee of anyone&apos;s qualifications or the quality or safety of what they offer.
              </p>
              <p>
                Our report on what brands pay fitness creators is built from listings that brands posted publicly. The figures describe those listings. They are not an offer of work, a promise of what you will be paid, or legal or financial advice. Read any contract yourself before you sign it.
              </p>
              <p>
                If you are named on this site and something is wrong, write to{" "}
                <a href={`mailto:${SITE.email}`} className="text-primary hover:underline">
                  {SITE.email}
                </a>{" "}
                and we will correct it or remove it.
              </p>
            </LegalSection>

            <LegalSection title="4. Do Your Own Checks">
              <p>
                Always do your own due diligence before engaging any business or person named here: verify credentials, licensing, and insurance directly with them, and consult a physician before beginning any training, recovery, or nutrition program. Fitness, recovery, and athletic activities, including saunas, cold plunges, and physical training, carry inherent risks. You engage in them at your own risk.
              </p>
            </LegalSection>

            <LegalSection title="5. Prohibited Conduct">
              <p>You agree not to:</p>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
                <li>Use the site for any unlawful purpose</li>
                <li>Attempt to gain unauthorized access to any part of the site</li>
                <li>Use automated tools to scrape or collect data without permission</li>
                <li>Republish our rankings, articles, or reports as your own</li>
              </ul>
            </LegalSection>

            <LegalSection title="6. Intellectual Property">
              <p>
                The {SITE.name} name, logo, and all content on this website are the property of {SITE.name} and are protected by copyright, trademark, and other intellectual property laws.
              </p>
              <p>
                Photos and answers that people sent us before December 2026, for example for a Creator Spotlight, stay published under the license they granted when they sent them. If one of them is yours and you want it taken down, write to us and we will remove it.
              </p>
            </LegalSection>

            <LegalSection title="7. Disclaimer of Warranties">
              <p>
                The site is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any kind, either express or implied. We do not warrant that it will be uninterrupted, error-free, or completely secure.
              </p>
              <p>
                We work from public information and we can be wrong. We do not warrant the accuracy, completeness, or currency of any ranking, article, or report. We are not responsible for the acts or omissions of any person or business named on this site, or for any injury, loss, or damage arising from your dealings with one.
              </p>
            </LegalSection>

            <LegalSection title="8. Limitation of Liability">
              <p>
                To the maximum extent permitted by applicable law, {SITE.name} shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the site or your dealings with any person or business named on it, even if we have been advised of the possibility of such damages.
              </p>
            </LegalSection>

            <LegalSection title="9. Governing Law">
              <p>
                These terms shall be governed by and construed in accordance with the laws of the Province of British Columbia and the federal laws of Canada applicable therein. Any disputes shall be resolved through good-faith negotiation; if that fails, in the courts of British Columbia.
              </p>
            </LegalSection>

            <LegalSection title="10. Contact Us">
              <p>
                If you have questions about these Terms of Use, please contact us:
              </p>
              <div className="mt-3 space-y-1">
                <p className="font-semibold text-on-surface">1428093 B.C. LTD.</p>
                <p className="font-semibold text-on-surface">{SITE.name}</p>
                <p>
                  <a href={`mailto:${SITE.email}`} className="text-primary hover:underline">
                    {SITE.email}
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
