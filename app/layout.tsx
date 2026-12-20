import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import Providers from './providers'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://politaevjs.vercel.app'

const description =
  'Практические курсы по JavaScript, Node.js и бэкенд-разработке. ИИ-ассистент отвечает на вопросы строго по материалам уроков.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'PolitaevJS',
  title: {
    default: 'PolitaevJS — курсы по JavaScript и Node.js',
    template: '%s — PolitaevJS',
  },
  description,
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    siteName: 'PolitaevJS',
    title: 'PolitaevJS — курсы по JavaScript и Node.js',
    description,
  },
  twitter: {
    card: 'summary',
    title: 'PolitaevJS — курсы по JavaScript и Node.js',
    description,
  },
}

export const viewport: Viewport = {
  themeColor: '#0f0f0f',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="bg-canvas font-sans text-fg antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-fg"
        >
          К содержимому
        </a>
        <Providers>
          <div id="content" tabIndex={-1}>
            {children}
          </div>
        </Providers>
      </body>
    </html>
  )
}
