import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Content Autopilot — AI Video Studio',
  description: 'Generate AI videos and post automatically to TikTok, YouTube & Instagram',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
