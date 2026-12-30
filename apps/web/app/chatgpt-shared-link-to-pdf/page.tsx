import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import HeroInputCard from '../../components/HeroInputCard';
import Footer from '../../components/Footer';
import { siteUrl } from '../../lib/branding';

export const metadata: Metadata = {
  title: 'Convert ChatGPT Shared Link to PDF Free',
  description:
    'Convert public ChatGPT shared links into readable PDFs. Learn supported share URL formats, private vs. public link access, and conversion limits.',
  robots: 'index, follow',
  alternates: {
    canonical: `${siteUrl}/chatgpt-shared-link-to-pdf`
  },
  openGraph: {
    title: 'Convert ChatGPT Shared Link to PDF Free',
    description:
      'Convert public ChatGPT shared links into readable PDFs. Learn supported share URL formats and how shared-link conversion works.',
    url: `${siteUrl}/chatgpt-shared-link-to-pdf`,
    type: 'website',
    images: [
      {
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Convert ChatGPT Shared Link to PDF Free',
    description:
      'Convert public ChatGPT shared links into readable PDFs. Learn supported share URL formats and how shared-link conversion works.',
    images: [`${siteUrl}/og-image.png`]
  }
};

const faqItems = [
  {
    q: 'Which ChatGPT share URL formats are supported?',
    a: 'GPTtoPDF accepts exact HTTPS share links from chatgpt.com/share/..., chat.openai.com/share/..., share.openai.com/share/..., and shareg.pt/<id> (or shareg.pt/s/<id>). Subdomains are not supported.'
  },
  {
    q: 'Why does a private ChatGPT conversation URL (/c/...) fail?',
    a: 'Private /c/... URLs require your personal ChatGPT session to view. Use Share in ChatGPT to create a public link that opens without signing in.'
  },
  {
    q: 'How does shared-link conversion work?',
    a: 'GPTtoPDF fetches the public shared page server-side, parses the conversation messages, formats supported code, tables, and math, and returns a downloadable PDF.'
  },
  {
    q: 'Is my shared link or generated PDF stored?',
    a: 'The application does not intentionally save conversation contents or generated PDF files in its database or file storage. Hosting and analytics systems may still retain standard operational metadata.'
  }
];

export default function ChatGPTSharedLinkPage() {
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a
      }
    }))
  };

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
        name: 'ChatGPT Shared Link to PDF',
        item: `${siteUrl}/chatgpt-shared-link-to-pdf`
      }
    ]
  };

  const softwareLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'GPTtoPDF',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    url: siteUrl,
    description:
      'Convert public ChatGPT shared links into downloadable PDFs with support for code blocks, tables, and mathematical equations.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    }
  };

  return (
    <div>
      <Navbar />

      <main className="pt-6 pb-12">
        <section id="hero" className="px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center">
              <h1 className="text-3xl sm:text-4xl font-extrabold">Convert a ChatGPT Shared Link to PDF</h1>
              <p className="text-slate-600 mt-4 text-lg">
                Paste a publicly accessible HTTPS ChatGPT share link to download a formatted PDF. No extension or GPTtoPDF account is required.
              </p>
            </div>

            <div className="mt-8">
              <HeroInputCard />
            </div>
          </div>
        </section>

        <section id="supported-formats" className="px-4 mt-12">
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="text-2xl font-bold">Supported Public Share URL Formats</h2>
            <p className="text-slate-600">
              GPTtoPDF validates every submitted URL before fetching it. Links must use HTTPS, match one of the exact supported hostnames below (subdomains are not accepted), and follow the required public share path:
            </p>
            <ul className="list-disc pl-6 text-slate-600 space-y-2">
              <li><code className="bg-slate-100 px-1.5 py-0.5 rounded">https://chatgpt.com/share/&lt;id&gt;</code></li>
              <li><code className="bg-slate-100 px-1.5 py-0.5 rounded">https://chat.openai.com/share/&lt;id&gt;</code></li>
              <li><code className="bg-slate-100 px-1.5 py-0.5 rounded">https://share.openai.com/share/&lt;id&gt;</code></li>
              <li><code className="bg-slate-100 px-1.5 py-0.5 rounded">https://shareg.pt/&lt;id&gt;</code> or <code className="bg-slate-100 px-1.5 py-0.5 rounded">https://shareg.pt/s/&lt;id&gt;</code></li>
            </ul>
            <p className="text-slate-600 text-sm">
              Share IDs must be 8–128 characters using letters, numbers, hyphens, or underscores. Query strings and URL fragments pasted from a share link are stripped before validation.
            </p>
          </div>
        </section>

        <section id="private-vs-public" className="px-4 mt-12">
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="text-2xl font-bold">Private vs. Public Conversations</h2>
            <p className="text-slate-600">
              A normal conversation URL (such as <code className="bg-slate-100 px-1.5 py-0.5 rounded">chatgpt.com/c/...</code>) is private to your account and cannot be fetched by external services. To create a compatible link, open the conversation in ChatGPT, select <strong>Share</strong>, and copy the public URL. You can verify it works by opening it in an incognito or private browser window without signing in.
            </p>
            <p className="text-slate-600">
              Because shared links are publicly viewable by anyone who has the URL, avoid creating share links for conversations containing personal details, credentials, or confidential data.
            </p>
          </div>
        </section>

        <section id="how-shared-links-work" className="px-4 mt-12">
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="text-2xl font-bold">How Shared-Link Conversion Works &amp; Limitations</h2>
            <p className="text-slate-600">
              When you submit a link, GPTtoPDF fetches the public share page on the server, extracts the conversation structure, and renders a paginated PDF using headless Chromium. Common headings, lists, code blocks, tables, and supported LaTeX math (via MathJax) are formatted where present.
            </p>
            <ul className="list-disc pl-6 text-slate-600 space-y-2">
              <li>Deleted or revoked share links return an error and cannot be exported.</li>
              <li>Very long or complex conversations may take longer or hit server execution-time and response-size limits.</li>
              <li>Upstream rate limits or temporary access challenges can occasionally interrupt a fetch.</li>
              <li>Browser-specific or unsupported layouts may not match the ChatGPT web interface identically.</li>
            </ul>
          </div>
        </section>

        <section id="faq" className="px-4 mt-12">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>

            <div className="space-y-4">
              {faqItems.map((item, idx) => (
                <details
                  key={idx}
                  className="border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition cursor-pointer group"
                >
                  <summary className="font-semibold text-slate-800 group-open:text-blue-600 group-open:font-bold">
                    {item.q}
                  </summary>
                  <p className="text-slate-600 mt-3 text-sm leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="related" className="px-4 mt-10">
          <div className="max-w-3xl mx-auto text-center text-sm">
            <p className="text-slate-500">
              Related:{' '}
              <Link href="/" className="text-blue-600 hover:underline">ChatGPT to PDF Converter</Link>
              {' · '}
              <Link href="/how-to-use" className="text-blue-600 hover:underline">How to Use &amp; Troubleshooting</Link>
              {' · '}
              <Link href="/video/how-to-convert-chatgpt-to-pdf" className="text-blue-600 hover:underline">Video Guide</Link>
              {' · '}
              <Link href="/blog" className="text-blue-600 hover:underline">All Guides</Link>
            </p>
          </div>
        </section>

        <Footer />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      </main>
    </div>
  );
}
