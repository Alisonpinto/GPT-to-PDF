import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/privacy-and-processing';

export const metadata: Metadata = {
  title: 'What Happens to Your Conversation When You Generate a PDF',
  description:
    'How GPTtoPDF fetches, parses, and renders a ChatGPT share link, what is kept as operational metadata and aggregate statistics, and what is not stored.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="What Happens to Your Conversation When You Generate a PDF"
      description="A stage-by-stage walkthrough of a GPTtoPDF export: what your share link is used for, what the generated PDF and conversation content are, and which technical metadata and analytics records exist around a request."
      date="2026-12-28"
      updated="2026-12-31"
      sections={[
        {
          heading: 'What you submit',
          paragraphs: [
            'An export starts with one input: a publicly accessible ChatGPT share URL. You do not create an account, you are not asked for your ChatGPT login, and the converter cannot reach private conversations, because only public share URLs pass validation.',
            'The URL is the trigger and the address of the public page. Nothing else about you is required for the conversion itself.'
          ]
        },
        {
          heading: 'Server-side retrieval and parsing',
          paragraphs: [
            'The server fetches the public page behind your link over HTTPS within a fixed time budget. Redirects are followed only within the supported share services, and responses are capped at a fixed size. The purpose of the fetch is exactly the page behind your link; nothing else is loaded from it.',
            'The fetched page is parsed into an ordered list of conversation messages, which are normalized into Markdown blocks for rendering. Parsing happens in memory, in the same request that produces your PDF.'
          ]
        },
        {
          heading: 'PDF rendering and delivery',
          paragraphs: [
            'The rendered document is produced by a server-side browser in an isolated page that runs offline, cannot load external content, and cannot run page scripts. Images are not fetched into the document; they are replaced by their alternative text.',
            'The finished PDF is returned to your browser as a download. The PDF buffer exists for the duration of the request and is not written to the application database or to file storage.'
          ]
        },
        {
          heading: 'Conversation contents, PDF files, metadata, and analytics',
          paragraphs: [
            'It helps to separate four different kinds of data, because they are treated differently.'
          ],
          table: {
            headers: ['Category', 'What it covers', 'How it is handled'],
            rows: [
              ['Conversation contents', 'The messages behind your share link', 'Fetched and parsed in memory for your request; not intentionally saved to the database or file storage'],
              ['Generated PDF files', 'The document produced for you', 'Streamed to your browser as a download; not intentionally persisted as a file or database record'],
              ['Technical request metadata', 'Client identity used for rate limiting, and standard hosting or proxy logs', 'Rate limiting relies on a derived identifier computed from your network address rather than storing the raw address itself; hosting and security logs follow each provider\'s own retention practices'],
              ['Analytics records', 'Per-export outcome records and aggregate counters', 'Stored as operational statistics; described below']
            ]
          }
        },
        {
          heading: 'Operational telemetry and statistics',
          paragraphs: [
            'Each export attempt produces an analytics record in the operational database. The fields are operational, not conversational: whether the export succeeded, which pipeline stage failed and why at a category level, the HTTP status, the size of the generated PDF, the referrer and user agent, derived browser, operating system, and device type, and the generation duration. Visitor and session records use pseudonymous identifiers supplied by the browser-side telemetry, which also collects page, referrer, and performance events. These records do not intentionally include conversation text, and the pipeline\'s own tests assert that stage diagnostics never log conversation content.',
            'Two aggregate counters persist separately: the total number of successful exports and their cumulative byte size. Those totals are what the site footer displays. Geography fields are currently recorded as unknown rather than inferred from request headers.'
          ]
        },
        {
          heading: 'Public links are public',
          paragraphs: [
            'The privacy exposure of an export is dominated by one fact: a share link is viewable by anyone who has it, independently of GPTtoPDF. Creating the link is the moment the conversation becomes publicly reachable, so review a conversation for personal or confidential details before sharing it.',
            'You can stop future exports of a conversation by deleting its shared link in your ChatGPT sharing settings. Once the link is gone, requests for it fail as unavailable.'
          ]
        },
        {
          heading: 'Verify it yourself',
          paragraphs: [
            'GPTtoPDF is open source, so these statements can be checked rather than trusted. The public repository contains the URL validation, retrieval, parsing, rendering, statistics, and analytics code described above, together with the tests that pin the offline renderer and the no-content diagnostics behavior. The Privacy Policy remains the authoritative legal description, and any gap between it and the implementation should be reported through the contact page.'
          ]
        }
      ]}
      related={[
        { label: 'GPTtoPDF Privacy Policy', href: '/privacy-policy' },
        { label: 'How to export a ChatGPT conversation as a PDF', href: '/blog/how-to-export-chatgpt-conversation-as-pdf' },
        { label: 'About GPTtoPDF', href: '/about' }
      ]}
    />
  );
}
