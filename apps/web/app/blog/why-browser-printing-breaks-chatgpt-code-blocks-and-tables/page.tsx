import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables';

export const metadata: Metadata = {
  title: 'How GPTtoPDF Handles Math, Code Blocks, and Tables',
  description: 'Why browser Ctrl+P breaks ChatGPT formatting and how GPTtoPDF renders equations, code, and tables for print.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="How GPTtoPDF Handles Math, Code Blocks, and Tables"
      description="Browser print (Ctrl+P) is built for screens, not paginated documents. Here is how GPTtoPDF handles structured ChatGPT output."
      date="2026-12-28"
      sections={[
        {
          heading: 'Why browser print (Ctrl+P) breaks',
          paragraphs: [
            'ChatGPT is a web app designed for scrolling. When you press Ctrl+P, the browser tries to paginate fixed-width containers and scrollable code boxes, often clipping long lines, splitting table rows mid-cell, or dropping background styles.'
          ]
        },
        {
          heading: 'Code blocks and tables',
          paragraphs: [
            'GPTtoPDF extracts fenced code blocks and tables from the conversation and applies print-specific CSS rules. Code blocks wrap cleanly instead of overflowing off the page, and tables are sized to fit within the PDF margins.'
          ]
        },
        {
          heading: 'Math equations',
          paragraphs: [
            'Inline and display LaTeX equations are rendered server-side using MathJax before the PDF is generated. This avoids missing-font issues and keeps multi-line formulas readable on paper.'
          ]
        }
      ]}
    />
  );
}
