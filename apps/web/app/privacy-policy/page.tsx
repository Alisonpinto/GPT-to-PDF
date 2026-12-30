import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import CookiePreferencesButton from '../../components/CookiePreferencesButton';
import { siteUrl } from '../../lib/branding';
const pageUrl = `${siteUrl}/privacy-policy`;
export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for GPTtoPDF. How share links, conversation contents, generated PDFs, technical metadata, analytics, and optional advertising-related data are handled.',
  robots: { index: true, follow: true },
  alternates: {
    canonical: pageUrl
  },
  openGraph: {
    title: 'Privacy Policy | GPTtoPDF',
    description:
      'Privacy Policy for GPTtoPDF. How share links, conversation contents, generated PDFs, technical metadata, analytics, and optional advertising-related data are handled.',
    url: pageUrl,
    type: 'website'
  }
};
export default function PrivacyPolicyPage() {
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Privacy Policy',
        item: pageUrl
      }
    ]
  };
  return (
    <div>
      <Navbar />
      <main className="pt-6 pb-16">
        <nav aria-label="Breadcrumb" className="px-4 mt-4 mb-6">
          <div className="max-w-3xl mx-auto text-sm text-slate-500 font-medium flex items-center gap-2">
            <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-slate-900">Privacy Policy</span>
          </div>
        </nav>
        <section aria-labelledby="privacy-heading" className="px-4">
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 md:p-10 shadow-sm">
            <div className="mb-8 border-b border-slate-100 pb-8">
              <h1 id="privacy-heading" className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Privacy Policy</h1>
              <p className="mt-4 text-slate-500 font-medium">Last Updated: December 31, 2026</p>
            </div>
            <div className="space-y-8 text-slate-600 leading-relaxed md:text-lg">
              <p>
                This Privacy Policy explains how GPTtoPDF handles information when you use the website and its public ChatGPT shared-link-to-PDF service. It describes what is processed to generate a PDF, what technical records exist around a request, and which optional technologies can be involved.
              </p>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Information Processing</h2>
                <p>
                  The service processes the following categories of information, which are treated differently:
                </p>
                <ul className="list-disc pl-6 mt-4 space-y-3">
                  <li><strong>Submitted share URLs:</strong> the public ChatGPT link you paste. It is validated and used to fetch the shared page for your request, and is not intentionally persisted as a stored record of your activity.</li>
                  <li><strong>Retrieved conversation contents:</strong> the messages behind your link are fetched and parsed in memory to build your PDF. Conversation contents are not intentionally saved to the application database or file storage after the request.</li>
                  <li><strong>Generated PDF documents:</strong> returned to your browser as a download. PDF files are not intentionally stored; only the byte size of a successful export is added to an aggregate counter.</li>
                  <li><strong>Technical request metadata:</strong> data such as request time, request outcome, and standard hosting or proxy log entries. Rate limiting uses a derived identifier computed from your network address rather than storing the raw address itself; hosting, proxy, and security logs may still contain IP addresses, timestamps, user-agent strings, and response statuses according to each provider&apos;s practices.</li>
                </ul>
                <p className="mt-4">
                  Because the input must be a publicly accessible share link, the conversation you export is reachable by anyone who has the link, independently of GPTtoPDF. Avoid exporting conversations that contain personal, confidential, or sensitive information.
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Telemetry and Analytics</h2>
                <p>
                  The site collects operational telemetry to understand how the tool is used and to improve it. Browser-side telemetry can include a pseudonymous visitor identifier stored in browser local storage and a pseudonymous session identifier stored in session storage, the page path, referrer and campaign parameters, browser and operating-system details, browser version, device type, touch support, screen and viewport size, dark-mode state, language, timezone, and local hour of the visit.
                </p>
                <p className="mt-4">
                  Each PDF export attempt also produces an operational record containing whether it succeeded, which pipeline stage failed and a category-level reason when it failed, the HTTP status, the size of the generated PDF, the referrer and user agent, derived browser, operating-system, and device fields, and the generation duration. These records can be associated with the pseudonymous visitor and session identifiers described above. Telemetry does not intentionally include conversation contents, and the pipeline&apos;s tests assert that stage diagnostics never log conversation content. Geography is currently recorded as unknown rather than inferred from request headers.
                </p>
                <p className="mt-4">
                  Normal hosting and security logs may include an IP address, user agent, request path, timestamp, and response status, as described in section 3.
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Infrastructure and Third-Party Services</h2>
                <p>
                  GPTtoPDF runs as a containerized application on QuickTane cloud hosting, with PostgreSQL provided by Neon used for rate limiting, aggregate export counters, and the operational analytics records described in section 2. These providers process the technical metadata needed to operate, secure, and monitor the service, such as IP addresses, request timestamps, user-agent information, and performance data. Their own privacy policies and retention practices apply; we cannot state their exact retention periods and recommend reviewing their policies directly.
                </p>
                <p className="mt-4">
                  Optional analytics are provided by Microsoft Clarity. The Clarity script loads only if you accept optional cookies in the consent notice, and it may use cookies and similar device or session signals to produce usage analytics. Advertising-related processing is described separately in section 5.
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Cookies and Browser Storage</h2>
                <p>
                  GPTtoPDF uses browser local storage and session storage for essential purposes: your theme preference, dismissal state for site notices, your cookie-consent decision, and the pseudonymous analytics identifiers described in section 2. The consent notice lets you accept optional cookies or continue with essential storage only, and you can review that choice at any time with the control below or by clearing the stored values in your browser settings.
                </p>
                <p className="mt-4">
                  Optional analytics and advertising-related scripts are not loaded unless you accept optional cookies. Clearing browser storage does not delete server-side analytics records that were already created.
                </p>
                <div className="mt-5">
                  <CookiePreferencesButton />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">5. Advertising-Related Data Processing</h2>
                <p>
                  GPTtoPDF has prepared for, but has not yet enabled, Google advertising. The site publishes an ads.txt file identifying the existing Google AdSense publisher account, and an AdSense script is prepared to load only on the production site and only after you accept optional cookies. No advertisements are currently served, and approval for advertising has not been claimed or obtained.
                </p>
                <p className="mt-4">
                  If advertising is enabled in the future, Google and its partners may place and read cookies, use web beacons, and process IP addresses and other identifiers on this site in connection with serving ads, including personalization where lawful consent exists. Visitors in regions such as the European Economic Area, the United Kingdom, and Switzerland will be asked for consent through an appropriate consent flow before personalized advertising runs. You can read how Google handles data when you use our partners&apos; sites and apps at{' '}
                  <a
                    href="https://policies.google.com/technologies/partner-sites"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 font-medium hover:underline"
                  >
                    How Google uses data when you use our partners&apos; sites or apps
                  </a>
                  .
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">6. Updates to This Policy</h2>
                <p>
                  We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. The &quot;Last Updated&quot; date at the top of this page will indicate when changes were made.
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">7. Contact Us</h2>
                <p>
                  If you have questions about this Privacy Policy or how your data is handled, please visit our <Link href="/contact" className="text-blue-700 font-medium hover:underline">Contact</Link> page. For information on the rules governing use of the service, please see our <Link href="/terms" className="text-blue-700 font-medium hover:underline">Terms of Service</Link>.
                </p>
              </div>
            </div>
          </div>
        </section>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      </main>
    </div>
  );
}
