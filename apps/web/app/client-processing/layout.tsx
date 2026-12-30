import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { siteUrl } from '../../lib/branding';

export const metadata: Metadata = {
  title: 'Experimental Client Processing',
  description:
    'Experimental client-side canonical document preparation route for development and testing.',
  robots: {
    index: false,
    follow: false
  },
  alternates: {
    canonical: `${siteUrl}/client-processing`
  }
};

export default function ClientProcessingLayout({ children }: { children: ReactNode }) {
  return children;
}
