import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables';

export const metadata: Metadata = {
  title: 'How GPTtoPDF Handles Math, Code Blocks, and Tables',
  description:
    'A technical explanation of how GPTtoPDF converts ChatGPT Markdown, code blocks, tables, and LaTeX equations into paginated PDFs, with verified renderer behavior and known limits.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="How GPTtoPDF Handles Math, Code Blocks, and Tables"
      description="ChatGPT renders Markdown, LaTeX, code, and tables for a scrolling screen. This guide explains how those structures are converted into a paginated PDF, what the renderer guarantees, and where it deliberately stops short."
      date="2026-12-28"
      updated="2026-12-31"
      sections={[
        {
          heading: 'Why screen layouts paginate badly',
          paragraphs: [
            'A ChatGPT page is built for scrolling, not for paper. The conversation lives in fixed-width containers, code boxes scroll horizontally inside their own panels, and equations are typeset by browser-side math libraries that assume an infinitely tall viewport. When you print that page, the browser has to invent page breaks on the fly, and the results are familiar: code lines clipped at the paper edge, table rows cut in half between pages, equations that lose their fonts, and interface chrome mixed into the document.',
            'GPTtoPDF avoids this by not printing the ChatGPT page at all. It reads the conversation content, rebuilds it as a standalone print document, and renders that document with headless Chromium. The rest of this guide describes each stage of that pipeline and what it verifiably does.'
          ]
        },
        {
          heading: 'From conversation to print document',
          paragraphs: [
            'The pipeline runs in four steps. First the server fetches the public share page behind your link. Second, a parser extracts the messages in order from the page markup or the structured data embedded in it, and converts each message to Markdown. Third, that Markdown is rendered to HTML with the remark and rehype processors, including GitHub-flavored extensions for tables and strikethrough. Fourth, the HTML is loaded into an isolated Chromium page and written to a PDF with page margins and a footer template.',
            'The renderer processes messages with a small bounded worker pool and reassembles them in the original order, so a long conversation keeps its turn sequence. Every stage runs against a fixed execution deadline, and documents that exceed the size budgets are rejected outright rather than half-rendered.'
          ]
        },
        {
          heading: 'Code blocks: wrapping instead of clipping',
          paragraphs: [
            'Fenced code blocks are preserved as monospaced preformatted blocks. Because a PDF page has no horizontal scrollbar, the print stylesheet makes long lines wrap at any character instead of overflowing the page: code containers use pre-wrap with per-character overflow wrapping, so nothing is silently cut off at the paper edge.',
            'Literal code is also protected from the math pipeline. LaTeX-looking text inside a fenced block or inline code span is left untouched, which matters for conversations that discuss TeX itself. The example below is the kind of source the renderer receives, shown here as an illustration rather than a captured export.'
          ],
          code: {
            label: 'Illustrative source: fenced code block with a long line and literal LaTeX',
            content: [
              '```python',
              'def mandelbrot(c, limit=80):',
              '    z = 0.0',
              '    for iteration in range(limit):',
              '        if abs(z) > 2.0:',
              '            return iteration',
              '        z = z * z + c',
              '    return limit  # "\\frac{a}{b}" stays literal inside code fences',
              '```'
            ].join('\n')
          }
        },
        {
          heading: 'Mathematics: KaTeX first, MathJax for the hard cases',
          paragraphs: [
            'Conversations can carry equations in several delimiter styles: inline $…$ and display $$…$$, plus the LaTeX forms \\(…\\) and \\[…\\]. Before rendering, the pipeline normalizes the LaTeX delimiter styles into the dollar-sign forms and, when the shared page already contains browser-rendered math, recovers the original TeX source from the annotations that the browser math libraries embed. Recovered equations are therefore typeset again for print instead of being pasted as flattened screenshots of screen-rendered math.',
            'Rendering itself uses two engines. Standard inline and display expressions go through KaTeX, and environments that KaTeX does not support, such as align, gather, and equation blocks, are routed to MathJax with SVG output. If KaTeX fails on an expression, the renderer falls back to MathJax before giving up. KaTeX fonts are embedded into the document as WOFF2 data so the equations print with their intended glyphs, and the renderer waits for fonts to load before printing. Math blocks carry page-break rules that keep a single equation from being split across pages.',
            'The tokenizer is deliberately conservative: a lone dollar sign that looks like currency does not swallow the rest of a paragraph, and an unmatched price cannot consume a following heading or display equation.'
          ],
          code: {
            label: 'Illustrative source: equation styles the renderer accepts',
            content: [
              'Inline notation: \\(E = mc^2\\) or $\\alpha + \\beta$.',
              '',
              'Display notation:',
              '',
              '$$',
              '\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}',
              '$$',
              '',
              'Environment handled by the MathJax path:',
              '',
              '\\begin{align}',
              'f(x) &= x^2 + 1 \\\\',
              'g(x) &= \\frac{1}{x + 1}',
              '\\end{align}'
            ].join('\n')
          }
        },
        {
          heading: 'Tables: fitting width, repeating headers',
          paragraphs: [
            'Tables are rebuilt as bordered HTML tables sized to the full text column rather than the screen column that contained them. Wide tables remain readable because cell text wraps instead of pushing the table past the page edge, multi-line cells keep their line structure, and each row is kept intact across page breaks. When a table spans several pages, the header row is repeated on each page, which is the single biggest readability win over printing a scrolled web table.',
            'The example below shows the Markdown shape the renderer receives. Multi-line cell content collapses to single-line Markdown cells during extraction, and the print layout re-wraps it to the page width.'
          ],
          code: {
            label: 'Illustrative source: Markdown table',
            content: [
              '| Benchmark | Input fixtures | Renderer result |',
              '| --- | --- | --- |',
              '| Formatting markers | 16 | 16 preserved |',
              '| Table markers | 6 | 6 preserved |',
              '| Math typesetting | required | rendered |'
            ].join('\n')
          }
        },
        {
          heading: 'Fonts and characters',
          paragraphs: [
            'Body text uses a system font stack rather than web fonts, so ordinary prose prints consistently across server environments. Text is rendered as real glyphs rather than rasterized screenshots, which keeps the PDF searchable and selectable. Renderer benchmarks run against synthetic multilingual conversations confirmed coverage for CJK and right-to-left scripts, where purely client-side PDF libraries in the same evaluation produced missing-glyph boxes. The one deliberate exception is KaTeX math fonts, which are embedded as data because the print page loads no external assets.'
          ]
        },
        {
          heading: 'Pagination of long conversations',
          paragraphs: [
            'The document layout is designed around pagination rather than one long page: each message renders as its own card, headings avoid being stranded at a page bottom, code blocks, equations, and table rows avoid being split, and the footer is drawn inside the reserved page margin so it never overlaps content.',
            'To keep renders predictable, the pipeline applies bounded limits on conversation length, document size, mathematical complexity, and total render time. Conversations that exceed those limits are rejected with an explicit error rather than rendered slowly or partially, which is why the converter can tell you a long chat was too large instead of silently truncating it.'
          ]
        },
        {
          heading: 'What the renderer deliberately does not do',
          list: [
            'No external network access during PDF rendering: the print page runs offline and blocks external requests.',
            'No executable content: scripts, iframes, and unsafe link schemes are stripped, and images are replaced by their alternative text.',
            'No pixel-perfect reproduction of the ChatGPT interface: the output is a reading document with its own typography.',
            'No partial output on failure: a document that misses the deadline or exceeds a limit produces an error, not a truncated PDF.'
          ],
          paragraphs: [
            'The offline, script-blocking behavior is verified by the project\'s own renderer security checks, which assert that no page script executes and no external request succeeds while a PDF is produced.'
          ]
        },
        {
          heading: 'Verified behavior, and honest limits',
          paragraphs: [
            'The claims above come from the project itself: the renderer source and its test suite cover delimiter normalization, TeX recovery from rendered math, MathJax routing, embedded WOFF2 fonts, print page-break rules, blocked external images and unsafe links, and the size budgets. An internal engine evaluation also rendered 24 synthetic fixtures, including mixed formatting, long code lines, wide and multi-line tables, complex math, multilingual text, and a multi-page conversation, through the production renderer, with all content markers preserved and mathematics typeset.',
            'The limits are just as real. Very large conversations are rejected rather than rendered slowly, uploaded images are not fetched into the PDF, and browser-specific layouts from the original page are not reproduced exactly. Browser printing remains a reasonable option for a short, plain-text conversation, and it keeps everything local to your machine. For code-heavy, tabular, or equation-heavy exports, the dedicated renderer avoids the clipping and page-break failures that motivated it.'
          ],
          table: {
            headers: ['Aspect', 'GPTtoPDF', 'Browser print of the ChatGPT page'],
            rows: [
              ['Code blocks', 'Wrapped to the page; nothing clipped', 'May clip horizontally scrolled code'],
              ['Equations', 'Re-typeset for print with embedded math fonts', 'Depends on browser printing of web math'],
              ['Tables', 'Full-width, wrapped cells, repeated headers', 'Rows can split mid-cell across pages'],
              ['Page furniture', 'None; footer sits in the reserved margin', 'Interface chrome can appear'],
              ['Best fit', 'Structured or long conversations', 'Short, plain-text conversations']
            ]
          }
        }
      ]}
      related={[
        { label: 'How to export a ChatGPT conversation as a PDF', href: '/blog/how-to-export-chatgpt-conversation-as-pdf' },
        { label: 'Why certain ChatGPT shared links fail to export', href: '/blog/why-chatgpt-shared-links-fail-to-export' },
        { label: 'How to use GPTtoPDF', href: '/how-to-use' }
      ]}
    />
  );
}
