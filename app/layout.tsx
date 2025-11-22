import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'NitiSetu - AI-Powered Legal Information Assistant',
    template: '%s | NitiSetu'
  },
  description: 'Multilingual AI-powered legal information assistant for Indian law. Analyze legal scenarios and receive informational insights about applicable laws, defenses, and protections under Indian law. Available in all 22 official Indian languages plus English.',
  keywords: [
    'legal',
    'Indian law',
    'AI',
    'legal assistant',
    'NitiSetu',
    'legal information',
    'multilingual',
    'legal analysis',
    'Indian legal system',
    'legal advice',
    'constitutional law',
    'criminal law',
    'civil law'
  ],
  authors: [{ name: 'NitiSetu Team' }],
  creator: 'NitiSetu',
  publisher: 'NitiSetu',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://nitisetu.vercel.app',
    title: 'NitiSetu - AI-Powered Legal Information Assistant',
    description: 'Multilingual AI-powered legal information assistant for Indian law. Get informational insights about applicable laws, defenses, and protections.',
    siteName: 'NitiSetu',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NitiSetu - AI-Powered Legal Information Assistant',
    description: 'Multilingual AI-powered legal information assistant for Indian law',
  },
  alternates: {
    canonical: 'https://nitisetu.vercel.app',
  },
  category: 'Legal Technology',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#2563eb' },
    { media: '(prefers-color-scheme: dark)', color: '#1d4ed8' }
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://api.openai.com" />
        
        {/* Security headers via meta tags */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="Referrer-Policy" content="strict-origin-when-cross-origin" />
        
        {/* Favicon and app icons */}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        
        {/* Manifest for PWA capabilities */}
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="h-full antialiased bg-gray-50 text-gray-900 selection:bg-blue-100 selection:text-blue-900">
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded-md z-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Skip to main content
        </a>
        
        {/* Main application content */}
        <div id="root" className="h-full">
          {children}
        </div>
        
        {/* Screen reader announcements */}
        <div
          id="announcements"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        />
        
        {/* Loading indicator for screen readers */}
        <div
          id="loading-announcement"
          aria-live="assertive"
          aria-atomic="true"
          className="sr-only"
        />
      </body>
    </html>
  )
}
