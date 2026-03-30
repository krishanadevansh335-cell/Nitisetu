import type { Metadata, Viewport } from 'next'
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import GeometricBackground from '@/components/GeometricBackground'
import CustomCursor from '@/components/CustomCursor'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'NitiSetu - AI Legal Counsel',
    template: '%s | NitiSetu'
  },
  description: 'Your personal AI legal assistant for Indian Law. Expert analysis, instant answers, and multilingual support.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f172a',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`scroll-smooth ${playfair.variable} ${jakarta.variable}`}>
      <body className="text-slate-50 font-sans antialiased selection:bg-amber-500/30 selection:text-amber-200 cursor-none">
        <CustomCursor />
        <GeometricBackground />
        <Navbar />
        {children}
      </body>
    </html>
  )
}
