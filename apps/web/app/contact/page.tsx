import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { siteUrl } from '../../lib/branding';

const pageUrl = `${siteUrl}/contact`;

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with GPTtoPDF for bug reports, feature requests, failed conversion help, or privacy-related questions.',
  robots: { index: true, follow: true },
  alternates: {
    canonical: pageUrl
  },
  openGraph: {
    title: 'Contact | GPTtoPDF',
    description:
      'Get in touch with GPTtoPDF for bug reports, feature requests, failed conversion help, or privacy-related questions.',
    url: pageUrl,
    type: 'website'
  }
};

export default function ContactPage() {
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
        name: 'Contact',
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
            <span className="text-slate-900">Contact</span>
          </div>
        </nav>

        <section aria-labelledby="contact-heading" className="px-4">
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 md:p-10 shadow-sm">
            <h1 id="contact-heading" className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-8">Contact</h1>

            <div className="space-y-8 text-slate-600 leading-relaxed md:text-lg">
              <p>
                Use the email address or GitHub repository below to report issues, ask questions, or share feedback about GPTtoPDF.
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-2">
                <h2 className="text-xl font-bold text-slate-900">Email</h2>
                <p className="text-slate-900 font-medium text-lg">
                  <a href="mailto:prafulmohite2006@gmail.com" className="text-blue-700 hover:underline">prafulmohite2006@gmail.com</a>
                </p>
                <p className="text-sm text-slate-500">
                  Do not include private or sensitive conversation contents in your message.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">What to include</h2>
                <ul className="list-disc pl-6 space-y-3">
                  <li><strong>Bug reports &amp; failed conversions:</strong> Include the exact error message, browser/device type, and the share-link domain (not private content). You can also open an issue on{' '}<a href="https://github.com/PrafulCodes/GPT-to-PDF/issues" target="_blank" rel="noopener noreferrer" className="text-blue-700 font-medium hover:underline">GitHub Issues</a>.</li>
                  <li><strong>Feature requests:</strong> Describe the workflow or formatting case you would like improved.</li>
                  <li><strong>Privacy-related questions:</strong> Specify the policy section or data-handling question you are asking about.</li>
                </ul>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <p className="text-sm">
                  Review our <Link href="/how-to-use" className="text-blue-700 font-medium hover:underline">How to Use guide</Link> for troubleshooting, our <Link href="/privacy-policy" className="text-blue-700 font-medium hover:underline">Privacy Policy</Link> for data handling, or <Link href="/support" className="text-blue-700 font-medium hover:underline">Support</Link> to help keep the project running.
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
