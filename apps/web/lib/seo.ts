export const FAQ_ITEMS = [
  {
    q: 'How do I convert a ChatGPT shared link to PDF?',
    a: 'In ChatGPT, click Share on your conversation to create a public link, paste it into the converter, and click Generate PDF. Your browser downloads the PDF when processing finishes.'
  },
  {
    q: 'Do I need a Chrome extension or ChatGPT login?',
    a: 'No. GPTtoPDF fetches public ChatGPT share links server-side, so no extension or login is required.'
  },
<<<<<<< HEAD
  {
    q: 'Is GPTtoPDF free?',
    a: 'Yes. The converter is free and requires no signup.'
  },
  {
    q: 'Does it work on iPhone and Android?',
    a: 'Yes. It works in mobile browsers without installing an app.'
  },
  {
    q: 'Are code blocks, tables, and math equations preserved?',
    a: 'Yes. The renderer formats headings, lists, code blocks, tables, and LaTeX math (via MathJax) for print.'
  },
  {
    q: 'Why did my link fail or get rejected?',
    a: 'Only public HTTPS share links from chatgpt.com/share/... or chat.openai.com/share/... are accepted. Private chat URLs (/c/...), deleted links, and very long conversations that exceed serverless limits will fail.'
  },
  {
    q: 'Are my ChatGPT links or PDFs stored?',
    a: 'No. GPTtoPDF does not intentionally save conversation contents or generated PDFs in a database or file storage. Hosting and analytics systems may retain standard operational metadata.'
  }
=======
  { q: 'Is this ChatGPT PDF converter free?', a: 'Yes — the basic converter is free and requires no signup.' },
  { q: 'Does it work on iPhone and Android?', a: 'Yes. The site is mobile-first and works in mobile browsers without installing an app.' },
  { q: 'Will formatting and code blocks be preserved?', a: 'The renderer preserves headings, lists, code blocks, tables, and supported mathematical formulas where possible. Complex or unsupported browser formatting may not reproduce exactly.' },
  { q: 'Do I need to sign up?', a: 'No signup is required — simply paste a public ChatGPT share link.' },
  { q: 'Can I convert long ChatGPT conversations?', a: 'Large conversations can be converted, but very long chats may take longer or hit serverless limits.' },
  { q: 'Why was my link rejected?', a: 'The link must use HTTPS, come from a supported ChatGPT share domain, and be publicly accessible. Private links, login pages, incomplete URLs, and arbitrary web pages are rejected.' },
  { q: 'What if the PDF is incomplete or the download fails?', a: 'For a long or complex conversation, try a shorter public share link and run the export again. If the PDF downloads but looks incomplete, compare it with the source and contact support with the error details.' },
  { q: 'What should I check before sharing a conversation?', a: 'Only share content you are comfortable making public. Anyone with a public share link may be able to access its contents. Avoid including personal details, credentials, or confidential information. Review the conversation before sharing it.' },
  { q: 'Can I use my usual private ChatGPT conversation URL?', a: 'No. Open the conversation in ChatGPT, use Share to create a public link, and copy that link instead. You can check whether it opens in a private browser window without signing in.' },
  { q: 'Are my conversations or PDFs stored?', a: 'The application does not intentionally save conversation contents or generated PDF files in its database or file storage. Technical request and analytics metadata may be retained by hosting and operational systems. See the Privacy Policy for details.' }
>>>>>>> upstream/main
];
