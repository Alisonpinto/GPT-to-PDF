import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/privacy-and-processing';

export const metadata: Metadata = {
  title: 'What Happens to Your Conversation When You Generate a PDF',
  description: 'How GPTtoPDF processes your ChatGPT share link, what is stored, and what is not.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="What Happens to Your Conversation When You Generate a PDF"
      description="A clear explanation of how your shared link is processed and what data is retained."
      date="2026-12-28"
      sections={[
        {
          heading: 'How the request is processed',
          paragraphs: [
            'When you submit a public ChatGPT share link, the server fetches the public page, extracts the conversation messages, and renders them into a PDF using headless Chromium.',
            'The generated PDF is streamed directly back to your browser as a download.'
          ]
        },
        {
          heading: 'No conversation or PDF storage',
          paragraphs: [
            'GPTtoPDF does not intentionally save your conversation contents, prompts, or generated PDF files in a database or file storage. Once the response is sent, the rendered document is discarded.'
          ]
        },
        {
          heading: 'Operational and hosting metadata',
          paragraphs: [
            'Like most web applications, hosting providers and analytics tools may retain standard operational metadata such as request timestamps, error logs, and aggregate usage counts (for example, total PDFs generated).',
            'Because the input must be a public ChatGPT share link, avoid sharing links that contain sensitive personal or confidential data.'
          ]
        }
      ]}
    />
  );
}
