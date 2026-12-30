import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/why-chatgpt-shared-links-fail-to-export';

export const metadata: Metadata = {
  title: 'Why Certain ChatGPT Shared Links Fail to Export',
  description:
    'A troubleshooting reference for ChatGPT share links rejected or failed by GPTtoPDF: invalid URLs, deleted links, upstream blocks, size limits, and rate limits, with fixes for each.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="Why Certain ChatGPT Shared Links Fail to Export"
      description="Every failure the GPTtoPDF converter can report, what causes it, and what you can do about it. Each cause below is documented against the converter's own validation, retrieval, and rendering logic."
      date="2026-12-28"
      updated="2026-12-31"
      sections={[
        {
          heading: 'Confirm the link itself first',
          paragraphs: [
            'Before anything else, open your share link in a private or incognito browser window without signing in. If the conversation does not load there, GPTtoPDF cannot load it either, and no converter setting will change that. If it does load, the failure falls into one of the categories below, each of which the converter reports with its own message.'
          ]
        },
        {
          heading: 'Rejections that happen before any fetching',
          paragraphs: [
            'The converter validates the submitted URL before it contacts ChatGPT. A link is accepted only when it uses HTTPS, points at one of the exact supported share hostnames, and carries a well-formed public share path. Subdomains, embedded credentials, non-standard ports, and pasted query strings or fragments are not accepted.'
          ],
          table: {
            headers: ['What you pasted', 'Why it fails', 'What to do'],
            rows: [
              ['chatgpt.com/c/…', 'Private conversation URLs require your ChatGPT login', 'Create a share link with Share inside ChatGPT'],
              ['http://…', 'Only HTTPS share pages are fetched', 'Copy the https:// link from the Share dialog'],
              ['chat.example.com/share/… or a subdomain', 'Hostname is not one of the exact supported hosts', 'Use chatgpt.com, chat.openai.com, share.openai.com, or shareg.pt'],
              ['A truncated or edited share ID', 'Share IDs must be 8–128 characters of letters, digits, hyphens, or underscores', 'Recopy the complete link'],
              ['A link with tracking parameters', 'Query strings and fragments are stripped, then the path is checked', 'Paste the clean share URL; usually no action is needed']
            ]
          }
        },
        {
          heading: 'The share page could not be retrieved',
          paragraphs: [
            'After validation, the server fetches the public page behind the link within a fixed time budget, retrying transient upstream failures within a bounded retry allowance. When retrieval still fails, the response you see names the cause.'
          ],
          list: [
            'Deleted or revoked share link: the conversation is reported as not found or expired. Re-create the share link in ChatGPT if you still want the export.',
            'Access denied or an upstream challenge page: the shared page refused automated access. Opening the link in an incognito window is the quickest check; if it loads there, retrying later often succeeds.',
            'Upstream temporarily unavailable: a transient failure on the conversation service. the converter already retries these automatically within its bounded retry budget, so a manual retry after a short wait is the reasonable next step.',
            'Upstream request timed out: the page did not respond within the retrieval time budget. Retry, and consider a shorter conversation if it repeats.',
            'Upstream rate limiting: the conversation service throttled the request. Waiting a few minutes before retrying is usually enough.'
          ]
        },
        {
          heading: 'The conversation itself could not be used',
          paragraphs: [
            'Two failures happen after a successful fetch. An empty conversation, one with no exportable messages, is reported as containing no exportable messages; this happens with share links whose content consists only of unsupported attachments or blank turns. An unrepresentable conversation, where the page markup changed in a way the parser cannot read, is reported as an unusable response. Parser updates for new markup ship as converter fixes, so persistent cases of the second kind are worth reporting.'
          ]
        },
        {
          heading: 'Size and complexity limits',
          paragraphs: [
            'Long and heavy conversations can exceed the export limits. A share page larger than the fetch cap is rejected as too large to export, a conversation beyond the rendering limits is rejected rather than half-rendered, and a render that misses the execution deadline returns a time-limit message instead of a partial PDF. These limits exist so a single very large export cannot stall the service, and the error text always tells you which of the three happened.'
          ],
          table: {
            headers: ['What you see', 'What it means', 'What to do'],
            rows: [
              ['A message that the conversation is too large to export', 'The share page or the rendered document exceeded a size limit', 'Export a shorter or lighter conversation'],
              ['A message that the conversation is too large to export within the time limit', 'Rendering did not finish inside the execution deadline', 'Retry once, then export a smaller conversation'],
              ['A resource-limit error before any download starts', 'The conversation exceeded the rendering complexity limits', 'Split the conversation and export the parts separately']
            ]
          }
        },
        {
          heading: 'Limits on the converter side',
          paragraphs: [
            'GPTtoPDF also protects itself with per-client limits: a short-term burst allowance and a daily allowance for exports from one client, plus a shared rendering slot. When you exceed them, the response says the rate limit was exceeded together with a retry-after indication, and a busy moment returns a request to try again shortly. These limits reset on their own; waiting for the indicated period is the only fix.'
          ]
        },
        {
          heading: 'When to contact support',
          paragraphs: [
            'Contact the project if a link that loads in an incognito window fails repeatedly with the same message, if the converter reports an unusable conversation for a normal share page, or if an error text does not match anything above. Include the error message and the share domain; do not paste private conversation content into a support request.',
            'Bug reports and formatting issues can also be filed directly on the project repository, which is linked from every guide on this site.'
          ]
        }
      ]}
      related={[
        { label: 'How to export a ChatGPT conversation as a PDF', href: '/blog/how-to-export-chatgpt-conversation-as-pdf' },
        { label: 'How GPTtoPDF handles math, code blocks, and tables', href: '/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables' },
        { label: 'Contact GPTtoPDF', href: '/contact' }
      ]}
    />
  );
}
