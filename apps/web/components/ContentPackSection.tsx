import Link from 'next/link';

export default function ContentPackSection() {
  return (
    <section className="site-container home-section section-wide" aria-labelledby="saving-is-hard">
      <div className="section-intro">
        <h2 id="saving-is-hard" className="section-heading">
          Why Saving a ChatGPT Conversation Is Harder Than It Looks
        </h2>
        <p className="seo-body">
          A ChatGPT conversation is structured markdown—headings, nested lists, fenced code blocks, tables, and LaTeX equations—rendered
          for a scrolling screen. Printing it directly from the browser often clips code, breaks tables, and drops equations.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 dark:border-[#42464a] dark:bg-[#292c30] p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-[#fcfcfc]">Code Blocks and Tables</h3>
          <p className="mt-2">
            Browser print (Ctrl+P) struggles with horizontally scrollable code boxes and wide tables. GPTtoPDF wraps code cleanly and
            sizes tables to fit within PDF page margins.
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 dark:border-[#42464a] dark:bg-[#292c30] p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-[#fcfcfc]">Math Equations</h3>
          <p className="mt-2">
            Inline and display LaTeX formulas are rendered server-side with MathJax before generating the PDF, keeping equations sharp and
            readable on paper.
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 dark:border-[#42464a] dark:bg-[#292c30] p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-[#fcfcfc]">Public Share Links Only</h3>
          <p className="mt-2">
            Paste any public ChatGPT share link (chatgpt.com/share/... or chat.openai.com/share/...). No browser extension or ChatGPT
            login is required.
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 dark:border-[#42464a] dark:bg-[#292c30] p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-[#fcfcfc]">No Conversation Storage</h3>
          <p className="mt-2">
            Your conversation is processed in memory to generate the PDF and streamed back to your browser. GPTtoPDF does not
            intentionally save your chat contents or generated PDFs.
          </p>
        </article>
      </div>
      <p className="seo-body">
        Guides:{' '}
        <Link href="/blog/how-to-export-chatgpt-conversation-as-pdf" className="link text-blue-700 hover:underline">
          How to Export a ChatGPT Conversation as a PDF
        </Link>
        {' · '}
        <Link href="/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables" className="link text-blue-700 hover:underline">
          How GPTtoPDF Handles Math, Code, and Tables
        </Link>
        {' · '}
        <Link href="/blog/why-chatgpt-shared-links-fail-to-export" className="link text-blue-700 hover:underline">
          Why Certain Shared Links Fail
        </Link>
        {' · '}
        <Link href="/blog/privacy-and-processing" className="link text-blue-700 hover:underline">
          Privacy &amp; Processing
        </Link>
      </p>
    </section>
  );
}
