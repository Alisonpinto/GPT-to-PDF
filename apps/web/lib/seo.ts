export const FAQ_ITEMS = [
  {
    q: 'How do I convert a ChatGPT shared link to PDF?',
    a: 'In ChatGPT, click Share on your conversation to create a public link, paste it into the converter, and click Generate PDF. Your browser downloads the PDF when processing finishes.'
  },
  {
    q: 'Do I need a Chrome extension or ChatGPT login?',
    a: 'No. GPTtoPDF fetches public ChatGPT share links server-side, so no extension or login is required.'
  },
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
];
