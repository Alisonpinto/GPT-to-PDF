import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/why-chatgpt-shared-links-fail-to-export';

export const metadata: Metadata = {
  title: 'Why Certain ChatGPT Shared Links Fail to Export',
  description: 'Practical troubleshooting for ChatGPT share links that fail to fetch, time out, or get rejected.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="Why Certain ChatGPT Shared Links Fail to Export"
      description="Common reasons a ChatGPT share link fails to convert to PDF and how to fix each one."
      date="2026-12-28"
      sections={[
        {
          heading: 'You pasted a private chat URL instead of a share link',
          paragraphs: [
            'URLs like https://chatgpt.com/c/... only work when you are logged into your ChatGPT account. GPTtoPDF only accepts public share links (/share/...).',
            'Fix: Open the conversation in ChatGPT, click Share, and copy the public link.'
          ]
        },
        {
          heading: 'The share link was deleted or expired',
          paragraphs: [
            'If you deleted a shared link in your ChatGPT settings, OpenAI returns a 404 page. Open the link in an incognito/private browser window to verify it is still publicly viewable.'
          ]
        },
        {
          heading: 'The conversation is too long or complex',
          paragraphs: [
            'Serverless PDF generation has strict execution time and memory limits. Extremely long conversations with heavy code blocks, large tables, or many images can time out before the PDF finishes rendering.',
            'Fix: Try again once in case of a transient network hiccup, or break very long sessions into smaller chats.'
          ]
        },
        {
          heading: 'Temporary upstream blocks or rate limits',
          paragraphs: [
            'Occasionally OpenAI rate-limits or challenges automated requests to shared pages. If a valid public link fails unexpectedly, wait a minute and try again.'
          ]
        }
      ]}
    />
  );
}
