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
    'How to Export a ChatGPT Conversation as a PDF',
    '/blog/how-to-export-chatgpt-conversation-as-pdf',
    'Step-by-step instructions for creating a public share link and downloading a clean PDF.'
  ],
  [
    'How GPTtoPDF Handles Math, Code Blocks, and Tables',
    '/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables',
    'Why browser Ctrl+P breaks ChatGPT formatting and how GPTtoPDF renders equations, code, and tables.'
  ],
  [
    'Why Certain ChatGPT Shared Links Fail to Export',
    '/blog/why-chatgpt-shared-links-fail-to-export',
    'Practical troubleshooting for private URLs, deleted links, and long-chat timeouts.'
  ],
  [
    'What Happens to Your Conversation When You Generate a PDF',
    '/blog/privacy-and-processing',
    'How your share link is processed, what is stored, and what is discarded.'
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
            Practical guides for exporting ChatGPT conversations as readable PDFs.
          </p>
          <div className="mt-10 space-y-5">
            {posts.map(([title, href, description]) => (
              <article key={href} className="rounded-2xl border border-slate-200 dark:border-[#42464a] dark:bg-[#292c30] p-6">
                <h2 className="text-xl font-bold">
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
