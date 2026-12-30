import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { siteUrl } from '../../lib/branding';

const pageUrl = `${siteUrl}/how-to-use`;

export const metadata: Metadata = {
  title: 'How to Use GPTtoPDF',
  description:
    'Learn how to convert a public ChatGPT share link into a PDF, what the converter supports, and how to troubleshoot failed exports.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'How to Use GPTtoPDF',
    description:
      'Step-by-step instructions for converting public ChatGPT share links into readable PDFs.',
    url: pageUrl,
    type: 'website'
  }
};

export default function HowToUsePage() {
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'How to Use', item: pageUrl }
    ]
  };

  return (
    <div>
      <Navbar />
      <main className="pt-6 pb-16">
        <nav aria-label="Breadcrumb" className="px-4 sm:px-6 lg:px-8 mt-4 mb-6">
          <div className="max-w-5xl mx-auto text-sm text-slate-500 font-medium flex items-center gap-2">
            <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-slate-900">How to Use</span>
          </div>
        </nav>

        <section aria-labelledby="how-to-use-heading" className="px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 md:p-10 shadow-sm">
            <h1 id="how-to-use-heading" className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-6">
              How to use GPTtoPDF
            </h1>

            <div className="space-y-8 text-slate-600 leading-relaxed md:text-lg">
              <p>
                GPTtoPDF converts a public ChatGPT share link into a downloadable PDF. No account, login, or browser extension is required.
              </p>

              <ol className="list-decimal pl-6 space-y-4">
                <li>
                  <strong className="text-slate-900">Create a public share link.</strong> In ChatGPT, open the conversation menu, choose Share, and copy the link.
                </li>
                <li>
                  <strong className="text-slate-900">Paste the link.</strong> Return to the <Link href="/" className="text-blue-700 font-medium hover:underline">GPTtoPDF converter</Link>, paste the complete HTTPS link, and select Generate PDF.
                </li>
                <li>
                  <strong className="text-slate-900">Download the result.</strong> When server-side rendering finishes, your browser downloads the generated PDF.
                </li>
              </ol>

              <p className="text-base">
                Prefer a quick walkthrough? <Link href="/video/how-to-convert-chatgpt-to-pdf" className="text-blue-700 font-medium hover:underline">Watch the video demonstration</Link>.
              </p>

              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3">Supported links</h2>
                <p>
                  The converter accepts public HTTPS links matching one of these exact hostnames (subdomains are not supported): <code className="bg-slate-100 px-1.5 py-0.5 rounded">chatgpt.com/share/&lt;id&gt;</code>, <code className="bg-slate-100 px-1.5 py-0.5 rounded">chat.openai.com/share/&lt;id&gt;</code>, <code className="bg-slate-100 px-1.5 py-0.5 rounded">share.openai.com/share/&lt;id&gt;</code>, or <code className="bg-slate-100 px-1.5 py-0.5 rounded">shareg.pt/&lt;id&gt;</code> (or <code className="bg-slate-100 px-1.5 py-0.5 rounded">shareg.pt/s/&lt;id&gt;</code>). Private conversation URLs (<code className="bg-slate-100 px-1.5 py-0.5 rounded">/c/...</code>), sign-in pages, uploaded files, and arbitrary web pages are not supported.
                </p>
                <p className="mt-3">
                  Before creating a share link, check that the conversation contains no personal, confidential, or sensitive information. Anyone with a public share link may be able to view it.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3">Supported formatting &amp; output limitations</h2>
                <p>
                  The service fetches the public page behind your link, parses the conversation, and renders a PDF in a server-side browser. Common headings, lists, code blocks, tables, images, and supported LaTeX math (via MathJax) are formatted where the source page exposes them.
                </p>
                <ul className="list-disc pl-6 mt-3 space-y-2">
                  <li>Unusually complex or browser-specific layouts may not reproduce identically to ChatGPT&apos;s web UI.</li>
                  <li>Long conversations with heavy code blocks, tables, or math take longer and can exceed execution-time or response-size limits.</li>
                  <li>See <Link href="/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables" className="text-blue-700 font-medium hover:underline">How GPTtoPDF handles math, code blocks, and tables</Link> for more detail.</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3">Common errors &amp; troubleshooting</h2>
                <ul className="list-disc pl-6 space-y-3">
                  <li><strong>Invalid or unsupported URL:</strong> Make sure the link is public, complete, starts with <code className="bg-slate-100 px-1.5 py-0.5 rounded">https://</code>, and uses a supported share domain. A normal private ChatGPT URL (<code className="bg-slate-100 px-1.5 py-0.5 rounded">/c/...</code>) cannot be fetched.</li>
                  <li><strong>Deleted or private link:</strong> Open the link in a private/incognito browser window without signing in. If it does not load, create a new public share link in ChatGPT.</li>
                  <li><strong>Timeouts on very long chats:</strong> Long or complex conversations may hit serverless limits. Try exporting a shorter shared conversation.</li>
                  <li><strong>Interrupted download:</strong> Retry from the converter and confirm your browser allows downloads from <code className="bg-slate-100 px-1.5 py-0.5 rounded">www.gpttopdf.site</code>.</li>
                  <li><strong>Persistent failures:</strong> Visit the <Link href="/contact" className="text-blue-700 font-medium hover:underline">Contact</Link> page with the error message and link domain. Do not email private conversation content.</li>
                </ul>
              </div>

              <p>
                For details on how submitted links are processed, read the <Link href="/privacy-policy" className="text-blue-700 font-medium hover:underline">Privacy Policy</Link> or <Link href="/blog/privacy-and-processing" className="text-blue-700 font-medium hover:underline">Privacy &amp; processing guide</Link>.
              </p>
            </div>
          </div>
        </section>

        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      </main>
    </div>
  );
}
