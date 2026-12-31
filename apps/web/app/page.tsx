import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import './page.css';
import Navbar from '../components/Navbar';
import HeroInputCard from '../components/HeroInputCard';
import FAQ from '../components/FAQ';
import PdfGallery from '../components/PdfGallery';
import { FAQ_ITEMS } from '../lib/seo';
import Footer from '../components/Footer';
import { siteUrl } from '../lib/branding';

export const metadata: Metadata = {
  title: {
    absolute: 'ChatGPT Link to PDF Converter | GPTtoPDF'
  },
  description:
    'GPTtoPDF is a free ChatGPT Link to PDF Converter. Convert shared links to PDF without login or extensions. Preserves tables, code, and math formatting.',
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
  'Free to use',
  'No signup',
  'No browser extension'
];

const howCards = [
  {
    step: '01',
    title: 'Copy your ChatGPT shared link',
    body: 'Use Share in ChatGPT to generate a public HTTPS link.'
  },
  {
    step: '02',
    title: 'Paste it into GPTtoPDF',
    body: 'Paste the link into the converter above.'
  },
  {
    step: '03',
    title: 'Generate and download the PDF',
    body: 'Click Generate PDF to export and save your file.'
  }
];

export default function Page() {
  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'GPTtoPDF',
    url: siteUrl,
    description:
      'Convert public ChatGPT share links into downloadable PDFs with support for code blocks, tables, and mathematical equations.'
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
      'Convert ChatGPT shared links into downloadable PDFs with support for code blocks, tables, and mathematical equations.',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web'
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };

  return (
    <div className="home-page">
      <Navbar />

      <main>
        <section id="hero" className="site-container home-section hero-section">
          <div className="hero-inner">
            <div className="hero-copy">
              <h1 className="hero-headline">ChatGPT to PDF Converter</h1>

              <p className="hero-subtext">
                Convert ChatGPT shared links into downloadable PDFs with support for code blocks,
                tables and mathematical equations.
              </p>
            </div>

            <div className="hero-card-wrap card hero-card">
              <HeroInputCard />
            </div>

            <div className="trust-chip-row" role="list" aria-label="Key benefits">
              {trustChips.map((chip) => (
                <span key={chip} role="listitem" className="trust-chip">
                  <span aria-hidden="true" className="trust-chip-icon">✓</span>
                  <span>{chip}</span>
                </span>
              ))}
            </div>

            <div className="hero-links-row">
              <Link href="/video/how-to-convert-chatgpt-to-pdf" className="link hero-quick-link">
                Watch demo
              </Link>
              <span aria-hidden="true" className="hero-links-sep">·</span>
              <Link href="/how-to-use" className="link hero-quick-link">
                How to use
              </Link>
            </div>
          </div>
        </section>

        <section id="how" className="site-container home-section section-wide">
          <div className="section-intro">
            <p className="section-kicker">How it works</p>
            <h2 className="section-heading">Export a ChatGPT conversation in 3 steps</h2>
          </div>

          <div className="step-grid">
            {howCards.map((card) => (
              <article key={card.step} className="step-card card">
                <div className="step-number">{card.step}</div>
                <h3 className="step-title">{card.title}</h3>
                <p className="step-body">{card.body}</p>
              </article>
            ))}
          </div>

          <p className="how-note">
            Supported share URL formats and limits are documented in the{' '}
            <Link href="/chatgpt-shared-link-to-pdf" className="link">Shared-link guide</Link>.
          </p>
        </section>

        <section id="samples" className="site-container home-section section-wide">
          <div className="section-intro">
            <h2 className="section-heading">See what your PDF looks like</h2>
            <p className="section-subtext">Real examples generated using GPTtoPDF.</p>
          </div>
          <PdfGallery />
        </section>

        <section id="privacy" className="site-container home-section section-wide">
          <div className="privacy-inline card">
            <h2 className="privacy-inline-title">Privacy &amp; public links</h2>
            <p className="privacy-inline-body">
              GPTtoPDF processes publicly accessible ChatGPT share links only and does not
              intentionally store conversation contents or generated PDFs. Do not share links
              containing personal, confidential, or sensitive information.{' '}
              <Link href="/privacy-policy" className="link">Read the Privacy Policy</Link>.
            </p>
          </div>
        </section>

        <FAQ />

        <Footer />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      </main>
    </div>
  );
}
