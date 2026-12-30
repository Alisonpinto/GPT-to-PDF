import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/how-to-export-chatgpt-conversation-as-pdf';

export const metadata: Metadata = {
  title: 'How to Export a ChatGPT Conversation as a PDF',
  description:
    'A step-by-step guide to creating a public ChatGPT share link, converting it with GPTtoPDF, and downloading the PDF on desktop or mobile.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="How to Export a ChatGPT Conversation as a PDF"
      description="Create a public ChatGPT share link, paste it into the GPTtoPDF converter, and download a formatted PDF. This guide covers the full workflow, including long conversations, browser printing, and the mistakes that break exports."
      date="2026-12-28"
      updated="2026-12-31"
      sections={[
        {
          heading: 'What you need before you start',
          paragraphs: [
            'GPTtoPDF converts publicly accessible ChatGPT shared links into PDFs. It never asks for your ChatGPT login and cannot open private conversations, so the one thing you must prepare yourself is a public share link for the conversation you want to save.',
            'Because a share link makes the conversation viewable by anyone who has the URL, check it for personal details, credentials, or confidential material before creating one. If you want more background on what happens after you submit a link, read the privacy and processing guide linked at the end of this article.'
          ]
        },
        {
          heading: 'Step 1: Create a public ChatGPT share link',
          paragraphs: [
            'Open the conversation in ChatGPT, open the conversation menu, choose Share, and select Create link. Copy the full URL that ChatGPT shows you. A quick way to confirm the link is public is to open it in a private or incognito browser window without signing in: if the conversation loads there, the export will be able to reach it.'
          ],
          list: [
            'A shared link starts with https:// and points at a share page, for example chatgpt.com/share/….',
            'A normal conversation URL such as chatgpt.com/c/… is private to your account and is rejected by the converter.',
            'Share IDs are 8 to 128 characters of letters, numbers, hyphens, or underscores. Extra query strings or fragments copied along with the link are removed before validation.'
          ],
          table: {
            headers: ['Accepted share URL shape', 'Example host'],
            rows: [
              ['https://chatgpt.com/share/<id>', 'chatgpt.com'],
              ['https://chat.openai.com/share/<id>', 'chat.openai.com'],
              ['https://share.openai.com/share/<id>', 'share.openai.com'],
              ['https://shareg.pt/<id> or https://shareg.pt/s/<id>', 'shareg.pt']
            ]
          }
        },
        {
          heading: 'Step 2: Convert the link with GPTtoPDF',
          paragraphs: [
            'Paste the share URL into the input box on the GPTtoPDF home page and select Generate PDF. The server fetches the public page behind your link, extracts the conversation messages in order, renders them into a paginated document, and returns the PDF as a download.',
            'The download starts automatically when rendering finishes, and the file is named after the conversation title. You do not need an account, a browser extension, or any ChatGPT credentials. For a shorter walkthrough of the same steps, see the How to Use page, which also lists the supported link formats.'
          ]
        },
        {
          heading: 'Desktop and mobile workflows',
          paragraphs: [
            'The conversion runs on the server, so the same workflow works from a desktop browser and from a phone or tablet browser. On mobile, copy the share link from the ChatGPT app or your mobile browser, paste it into the GPTtoPDF page, and let the download finish before switching apps.',
            'No app installation or browser extension is involved on either platform. Long renders show progress messaging while the PDF is being prepared, so you can tell the difference between a slow export and a failed one.'
          ]
        },
        {
          heading: 'When browser printing is the better choice',
          paragraphs: [
            'You can also export a conversation by printing the ChatGPT page from your browser (Ctrl+P or Cmd+P) and choosing “Save as PDF”. For a short, plain-text conversation this can be perfectly adequate, and it keeps everything inside your browser.',
            'Browser printing becomes unreliable once the conversation contains code blocks, wide tables, or mathematical notation. Scrollable code boxes get clipped at the paper edge, table rows split across page boundaries, and equations depend on how the browser prints web fonts. The formatting guide on this site explains how GPTtoPDF handles those cases and where its renderer still has limits, so you can decide per conversation.'
          ]
        },
        {
          heading: 'Handling long conversations',
          paragraphs: [
            'Most conversations convert in a few seconds. The pipeline applies fixed deadlines and size budgets, so extremely long chats with many code blocks, tables, or equations can exceed the time limit or the response-size cap. When that happens the converter returns an explicit message such as a time-limit or size-limit error instead of producing a partial PDF.',
            'If a long thread fails, export a smaller portion of the conversation: create a share link for a shorter chat, or split the discussion into several conversations and export each one. The troubleshooting guide lists every failure reason the converter reports and what to do about each.'
          ]
        },
        {
          heading: 'Common export mistakes',
          list: [
            'Pasting a private conversation URL (/c/…) instead of a share link.',
            'Copying only part of the URL, or a link with the share ID truncated.',
            'Using a hostname the converter does not accept, including subdomains of supported hosts.',
            'Trying to export a share link you already deleted or revoked in ChatGPT.',
            'Expecting uploaded images to appear in the PDF; the renderer replaces images with their alternative text.',
            'Expecting an exact replica of the ChatGPT interface; the output is a reading document, not a screenshot.'
          ],
          paragraphs: [
            'If the converter rejects your link, the error text names the reason, and the troubleshooting guide maps each message to a fix.'
          ]
        }
      ]}
      related={[
        { label: 'Why certain ChatGPT shared links fail to export', href: '/blog/why-chatgpt-shared-links-fail-to-export' },
        { label: 'How GPTtoPDF handles math, code blocks, and tables', href: '/blog/why-browser-printing-breaks-chatgpt-code-blocks-and-tables' },
        { label: 'What happens to your conversation when you generate a PDF', href: '/blog/privacy-and-processing' }
      ]}
    />
  );
}
