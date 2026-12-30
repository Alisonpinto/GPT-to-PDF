import Link from 'next/link';
import Navbar from './Navbar';
import Footer from './Footer';

export type BlogTable = {
  headers: string[];
  rows: string[][];
};

export type BlogCodeSample = {
  label: string;
  content: string;
};

export type BlogSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  table?: BlogTable;
  code?: BlogCodeSample;
};

export type BlogRelatedLink = {
  label: string;
  href: string;
};

export default function BlogArticle({
  title,
  description,
  date,
  updated,
  sections,
  related = []
}: {
  title: string;
  description: string;
  date: string;
  updated?: string;
  sections: BlogSection[];
  related?: BlogRelatedLink[];
}) {
  return (
    <div>
      <Navbar />
      <main className="px-4 py-10">
        <article className="mx-auto max-w-3xl">
          <Link href="/blog" className="text-sm font-medium text-blue-700 dark:text-[#3daee9] hover:underline">All guides</Link>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-[#a1a9b1]">
            GPTtoPDF guide · Published {date}{updated ? ` · Updated ${updated}` : ''}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#fcfcfc] md:text-5xl">{title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-[#eff0f1]">{description}</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-[#a1a9b1]">
            GPTtoPDF is an independent open-source project maintained by Praful Mohite. This guide documents the converter&apos;s
            verified behavior and is published alongside the {' '}
            <Link href="/about" className="text-blue-700 dark:text-[#3daee9] hover:underline">project overview</Link> and the{' '}
            <a
              href="https://github.com/PrafulCodes/GPT-to-PDF"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 dark:text-[#3daee9] hover:underline"
            >
              public source repository
            </a>.
          </p>
          <div className="mt-10 space-y-9 text-slate-700 dark:text-[#eff0f1] md:text-lg md:leading-relaxed">
            {sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-[#fcfcfc]">{section.heading}</h2>
                {(section.paragraphs || []).map((paragraph) => <p key={paragraph} className="mt-3">{paragraph}</p>)}
                {section.list ? (
                  <ul className="mt-3 list-disc space-y-2 pl-6">
                    {section.list.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : null}
                {section.table ? (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-base">
                      <thead>
                        <tr>
                          {section.table.headers.map((header) => (
                            <th
                              key={header}
                              className="border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-900 dark:border-[#42464a] dark:bg-[#292c30] dark:text-[#fcfcfc]"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row.join('|')}>
                            {row.map((cell) => (
                              <td key={cell} className="border border-slate-200 px-3 py-2 align-top dark:border-[#42464a]">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {section.code ? (
                  <figure className="mt-4">
                    <figcaption className="mb-2 text-sm font-semibold text-slate-500 dark:text-[#a1a9b1]">{section.code.label}</figcaption>
                    <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 dark:border-[#42464a] dark:bg-[#292c30] dark:text-[#eff0f1]">
                      <code>{section.code.content}</code>
                    </pre>
                  </figure>
                ) : null}
              </section>
            ))}
          </div>
          {related.length > 0 ? (
            <section className="mt-12 rounded-2xl border border-slate-200 p-6 dark:border-[#42464a] dark:bg-[#292c30]">
              <h2 className="text-xl font-bold text-slate-900 dark:text-[#fcfcfc]">Continue reading</h2>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                {related.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-blue-700 dark:text-[#3daee9] hover:underline">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      </main>
      <Footer />
    </div>
  );
}
