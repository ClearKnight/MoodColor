import React from 'react';
import './globals.css'
import ClientLayout from './components/ClientLayout';
import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'MoodColor: AI Color Palette Generator from Text & Mood',
    template: '%s | MoodColor AI Palette Tool',
  },
  description: 'Generate unique AI color palettes from text descriptions, moods, or emotions with MoodColor. Your intuitive tool for instant color scheme creation and design inspiration.',
  keywords: 'AI color palette generator, text to color palette, mood to color palette, emotion to color scheme, color palette from words, color scheme from description, AI design tool, creative color palettes, color inspiration, instant color schemes, branding colors, UI colors',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://github.com/ClearKnight/MoodColor'),
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' }
    ],
    shortcut: '/favicon.ico',
    apple: '/favicon.svg',
  },
  openGraph: {
    title: 'MoodColor: AI Color Palette Generator from Text & Mood',
    description: 'Instantly create stunning color palettes from text, moods, or emotions using MoodColor\'s AI. Get your unique color scheme now!',
    images: [
      {
        url: '/55shots_so.png',
        width: 1200,
        height: 630,
        alt: 'MoodColor - AI generating a color palette from a text or mood description.',
      },
    ],
    locale: 'en_US',
    type: 'website',
    siteName: 'MoodColor',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MoodColor: AI Color Palette Generator from Text & Mood',
    description: 'Turn text, moods, or emotions into beautiful AI-generated color palettes with MoodColor. Perfect for instant design inspiration!',
    images: ['/55shots_so.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <ClientLayout>
          {children}
        </ClientLayout>
      </body>
    </html>
  )
}
