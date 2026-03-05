import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
})

export const metadata: Metadata = {
  title: 'Taskflow - Elegant To-Do App',
  description: 'A beautifully crafted to-do application with smooth animations and modern design.',
  icons: {
    icon: [{ url: '/new-icon.png', type: 'image/png' }],
    shortcut: '/new-icon.png',
    apple: '/new-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#4a6cf7',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        {children}
        <Toaster position="bottom-center" richColors />
        <Analytics />
      </body>
    </html>
  )
}
