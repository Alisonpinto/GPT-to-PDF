import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { siteUrl } from '../../lib/branding';

export const metadata: Metadata = {
  title: 'Guides',
  description: 'Practical guides on exporting ChatGPT conversations to PDF, formatting math and code, troubleshooting links, and privacy.',
  alternates: { canonical: `${siteUrl}/blog` }
};

const posts = [
  [
    'Getting started',
    'How to Export a ChatGPT Conversation as a PDF',
    '/blog/how-to-export-chatgpt-conversation-as-pdf',
    'Create a public ChatGPT share link, convert it, and download the PDF. Covers desktop and mobile workflows, browser printing as an alternative, long conversations, and common mistakes.'
  ],
  [
    'Formatting and PDF quality',
    'How GPTtoPDF Handles Math, Code Blocks, and Tables',
    '/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables',
    'How Markdown, code blocks, LaTeX equations, and tables become a paginated PDF, which behaviors are verified in the renderer, and where the limits are.'
  ],
  [
    'Troubleshooting',
    'Why Certain ChatGPT Shared Links Fail to Export',
    '/blog/why-chatgpt-shared-links-fail-to-export',
    'Every export failure the converter can report, from rejected URLs and deleted links to upstream blocks, size limits, and rate limits, with the fix for each.'
  ],
  [
    'Privacy and processing',
    'What Happens to Your Conversation When You Generate a PDF',
    '/blog/privacy-and-processing',
    'The stage-by-stage lifecycle of an export: what your share link is used for, what metadata and analytics exist, and what is not stored.'
  ]
];

export default function BlogIndexPage() {
  return (
    <div>
      <Navbar />
      <main className="px-4 py-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-[#fcfcfc]">GPTtoPDF Guides</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-[#a1a9b1]">
            Practical guides for exporting ChatGPT conversations as readable PDFs. Start with the export walkthrough if you are new, then use the formatting, troubleshooting, and privacy guides as references.
          </p>
          <div className="mt-10 space-y-5">
            {posts.map(([label, title, href, description]) => (
              <article key={href} className="rounded-2xl border border-slate-200 dark:border-[#42464a] dark:bg-[#292c30] p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-[#a1a9b1]">{label}</p>
                <h2 className="mt-2 text-xl font-bold">
                  <Link href={href} className="text-blue-700 dark:text-[#3daee9] hover:underline">
                    {title}
                  </Link>
                </h2>
                <p className="mt-2 text-slate-600 dark:text-[#a1a9b1]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
