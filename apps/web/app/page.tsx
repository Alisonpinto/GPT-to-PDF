import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import './page.css';
import Navbar from '../components/Navbar';
import HeroInputCard from '../components/HeroInputCard';
import Footer from '../components/Footer';
import { siteUrl } from '../lib/branding';
import ContentPackSection from '../components/ContentPackSection';

export const metadata: Metadata = {
  title: 'ChatGPT Link to PDF Converter | GPTtoPDF',
  description:
    'GPTtoPDF is a free ChatGPT Link to PDF Converter. Convert shared links to PDF without login or extensions. Preserves tables, code, and math formatting.',
  keywords: [
    'chatgpt link to pdf converter',
    'chatgpt to pdf converter',
    'chat gpt link to pdf converter',
    'gpt link to pdf',
    'gpt to pdf',
    'chatgpt to pdf',
    'export chatgpt to pdf',
    'print chatgpt conversation',
    'save chatgpt conversation as pdf',
    'export chatgpt chat',
    'gpttopdf'
  ],
  alternates: {
    canonical: siteUrl
  },
  openGraph: {
    title: 'ChatGPT Link to PDF Converter | GPTtoPDF',
    description:
      'GPTtoPDF is a free ChatGPT Link to PDF Converter. Convert shared links to PDF without login or extensions. Preserves tables, code, and math formatting.',
    url: siteUrl,
    type: 'website',
    images: [
      {
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'GPTtoPDF homepage'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ChatGPT Link to PDF Converter | GPTtoPDF',
    description:
      'GPTtoPDF is a free ChatGPT Link to PDF Converter. Convert shared links to PDF without login or extensions. Preserves tables, code, and math formatting.',
    images: [`${siteUrl}/og-image.png`]
  }
};

const trustChips = [
  'No login required',
  'No Chrome extension',
  'Works on mobile',
  'Formatting preserved',
  'Private & secure'
];

export default function Page() {
  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'GPTtoPDF',
    url: siteUrl,
    description:
      'Convert ChatGPT conversations and shared links into clean PDFs instantly. Preserve formatting, code blocks, equations, and tables. Free, no login, works on mobile.'
  };

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'GPTtoPDF',
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/favicon.png`
    }
  };

  const softwareLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'GPTtoPDF',
    url: siteUrl,
    description:
      'Convert ChatGPT shared links into clean downloadable PDFs without installing anything. Mobile-friendly and free to use.',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web'
  };

  return (
    <div className="home-page">
      <Navbar />

      <main>
        <section id="hero" className="site-container home-section hero-section">
          <div className="hero-inner">
            <div className="hero-badge">FREE • NO LOGIN • MOBILE FRIENDLY</div>

            <div className="hero-copy">
              <h1 className="hero-headline">Convert ChatGPT Links & Conversations to PDF</h1>

              <p className="hero-subtext">
                GPTtoPDF converts a public ChatGPT share link into a downloadable PDF.
                Paste an HTTPS link and get a readable export with headings, code blocks,
                equations, and tables formatted where supported. No login or extension required.
              </p>
            </div>

            <div className="hero-card-wrap card hero-card">
              <HeroInputCard />
            </div>

            <div className="trust-chip-row" role="list" aria-label="Trust features">
              {trustChips.map((chip) => (
                <span key={chip} role="listitem" className="trust-chip">
                  <span aria-hidden="true" className="trust-chip-icon">✓</span>
                  <span>{chip}</span>
                </span>
              ))}
            </div>

          </div>
        </section>

        <section id="demo" className="site-container home-section section-wide video-section">
          <div className="section-intro">
            <h2 className="section-heading">
              <Link href="/video/how-to-convert-chatgpt-to-pdf" style={{ color: 'inherit', textDecoration: 'none' }} title="Watch the product demonstration video">
                See how gpttopdf.site works
              </Link>
            </h2>
            <p className="seo-body">From a ChatGPT shared link to a clean, downloadable PDF.</p>
          </div>
          
          <div className="video-container">
            <Link
              href="/video/how-to-convert-chatgpt-to-pdf"
              className="video-watch-link"
              aria-label="Watch the GPTtoPDF product demonstration"
            >
              <img
                src="/og-image.png"
                width="1280"
                height="720"
                alt="Watch how to convert a ChatGPT link to PDF"
                loading="lazy"
              />
              <span className="video-watch-action">Watch the product demonstration</span>
            </Link>
          </div>
        </section>

        <ContentPackSection />

        <Footer />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }} />
      </main>

    </div>
  );
}
