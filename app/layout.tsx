import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DispoPilot — Einsatzplanung für SHK-Betriebe',
  description: 'Digitale Einsatzplanung, Arbeitszettel mit Fotodokumentation und Kundenunterschrift für SHK-Betriebe.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="de">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
