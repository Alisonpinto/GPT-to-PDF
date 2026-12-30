'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { siteHost } from '../lib/branding';

const CONSENT_KEY = 'gpttopdf-cookie-consent';
const CONSENT_CHANGED_EVENT = 'gpttopdf:consent-changed';
const ADSENSE_CLIENT = 'ca-pub-9624450682944953';

const CLARITY_PROJECT_ID = 'yh0vyc2v5z';

const claritySnippet = `(function(c,l,a,r,i,t,y){
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");`;

export default function ConsentScripts() {
  const [nonEssentialAllowed, setNonEssentialAllowed] = useState(false);

  useEffect(() => {
    const readConsent = () => {
      try {
        setNonEssentialAllowed(
          window.localStorage.getItem(CONSENT_KEY) === 'accepted'
        );
      } catch {
        setNonEssentialAllowed(false);
      }
    };

    readConsent();
    window.addEventListener(CONSENT_CHANGED_EVENT, readConsent);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, readConsent);
  }, []);

  if (!nonEssentialAllowed) return null;

  const isProductionHost =
    typeof window !== 'undefined' &&
    window.location.hostname === siteHost;

  return (
    <>
      {isProductionHost ? (
        <Script
          id="adsense-loader"
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      ) : null}
      <Script id="clarity-analytics" strategy="afterInteractive">
        {claritySnippet}
      </Script>
    </>
  );
}
