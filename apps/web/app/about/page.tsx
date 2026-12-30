import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { creatorName, creatorUrl, siteUrl } from '../../lib/branding';

const pageUrl = `${siteUrl}/about`;

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn how GPTtoPDF converts public ChatGPT share links into readable PDFs, who maintains the open-source project, and how to contribute.',
  robots: { index: true, follow: true },
  alternates: {
    canonical: pageUrl
  },
  openGraph: {
    title: 'About | GPTtoPDF',
    description:
      'Learn how GPTtoPDF converts public ChatGPT share links into readable PDFs and how the open-source project is maintained.',
    url: pageUrl,
    type: 'website'
  }
};

export default function AboutPage() {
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
        name: 'About',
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
            <span className="text-slate-900">About</span>
          </div>
        </nav>

        <section aria-labelledby="about-heading" className="px-4">
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 md:p-10 shadow-sm">
            <h1 id="about-heading" className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-8">About GPTtoPDF</h1>

            <div className="space-y-6 text-slate-600 leading-relaxed md:text-lg">
              <p>
                <strong>GPTtoPDF</strong> is an independent, open-source web utility that converts publicly accessible ChatGPT shared links into downloadable PDF documents. It was created and is maintained by{' '}
                <a href={creatorUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 font-medium hover:underline">{creatorName}</a>{' '}
                to solve a straightforward problem: saving structured AI conversations without losing readable code blocks, tables, or math notation.
              </p>

              <h2 className="text-2xl font-bold text-slate-900 mt-10 mb-4">How It Works</h2>
              <p>
                Built as a Next.js web application, GPTtoPDF accepts a public HTTPS share link from supported ChatGPT domains, retrieves the shared page server-side, parses the conversation messages, renders supported LaTeX formulas via MathJax, and outputs a paginated PDF through headless Chromium.
              </p>
              <p>
                The application does not ask for your ChatGPT login, cannot access private conversations, and does not intentionally store conversation contents or generated PDF files in its database or file storage. Hosting and analytics systems may still process standard operational metadata. See the <Link href="/privacy-policy" className="text-blue-700 font-medium hover:underline">Privacy Policy</Link> for details.
              </p>

              <h2 className="text-2xl font-bold text-slate-900 mt-10 mb-4">Open Source &amp; Contributions</h2>
              <p>
                The source code is publicly available on GitHub at{' '}
                <a href="https://github.com/PrafulCodes/GPT-to-PDF" target="_blank" rel="noopener noreferrer" className="text-blue-700 font-medium hover:underline">github.com/PrafulCodes/GPT-to-PDF</a>.
                You can inspect how links are fetched and rendered, report formatting bugs, request features, or submit pull requests through{' '}
                <a href="https://github.com/PrafulCodes/GPT-to-PDF/issues" target="_blank" rel="noopener noreferrer" className="text-blue-700 font-medium hover:underline">GitHub Issues</a>.
              </p>

              <h2 className="text-2xl font-bold text-slate-900 mt-10 mb-4">Independence Notice</h2>
              <p>
                GPTtoPDF is an independently developed project and is not affiliated with, sponsored by, or endorsed by OpenAI. ChatGPT is a trademark of OpenAI.
              </p>

              <div className="mt-10 p-6 bg-slate-50 border border-slate-100 rounded-xl">
                <p className="m-0">
                  Have questions or feedback? Visit the <Link href="/contact" className="text-blue-700 font-medium hover:underline">Contact</Link> page, or view optional ways to <Link href="/support" className="text-blue-700 font-medium hover:underline">Support GPTtoPDF</Link>.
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
