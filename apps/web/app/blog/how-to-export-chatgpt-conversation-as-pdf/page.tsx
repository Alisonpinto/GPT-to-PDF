import type { Metadata } from 'next';
import BlogArticle from '../../../components/BlogArticle';
import { siteUrl } from '../../../lib/branding';

const slug = '/blog/how-to-export-chatgpt-conversation-as-pdf';

export const metadata: Metadata = {
  title: 'How to Export a ChatGPT Conversation as a PDF',
  description: 'Step-by-step instructions to save any ChatGPT conversation as a clean PDF using a public share link.',
  alternates: { canonical: `${siteUrl}${slug}` }
};

export default function Page() {
  return (
    <BlogArticle
      title="How to Export a ChatGPT Conversation as a PDF"
      description="Create a public ChatGPT share link, paste it into GPTtoPDF, and download a formatted PDF without browser extensions or logins."
      date="2026-12-28"
      sections={[
        {
          heading: '1. Create a public ChatGPT share link',
          paragraphs: [
            'Open the conversation you want to save in ChatGPT, click the Share button (or the three-dot menu), and select Create link. Copy the generated URL—it will start with https://chatgpt.com/share/ or https://chat.openai.com/share/.',
            'The link must be public. Private conversation URLs (like /c/...) require your ChatGPT login session and cannot be fetched by external tools.'
          ]
        },
        {
          heading: '2. Paste the link and generate the PDF',
          paragraphs: [
            'Paste the share URL into the input box on the GPTtoPDF home page and click Generate PDF. The server fetches the public page, parses the messages, and renders a paginated PDF.',
            'When processing finishes, your browser downloads the PDF automatically. No account, signup, or browser extension is required.'
          ]
        },
        {
          heading: '3. Tips for long conversations',
          paragraphs: [
            'Most conversations convert in a few seconds. Very long chats with dozens of code blocks or tables take longer and can occasionally hit serverless timeout limits.',
            'If a long thread times out, try exporting a shorter branch or splitting the conversation into smaller shared links.'
          ]
        }
      ]}
    />
  );
}
