import type { Metadata } from 'next'
import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { Sidebar } from '@/components/layout/Sidebar'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'CompareIQ — Professional Comparison Platform',
  description: 'Compare people across weighted categories with AI-powered insights and advanced analytics.',
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="overflow-hidden">
        <ThemeProvider>
          <div className="flex h-screen w-screen overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto overflow-x-hidden">
              {children}
            </main>
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: '!bg-[hsl(var(--surface-2))] !text-[hsl(var(--text-primary))] !border !border-[hsl(var(--border))] !rounded-xl !shadow-lg',
              duration: 3000,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
