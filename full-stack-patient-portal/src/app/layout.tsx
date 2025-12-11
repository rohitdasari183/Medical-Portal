import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Patient Document Portal',
  description: 'Secure patient portal for uploading, viewing, and managing medical documents',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} antialiased min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-sky-900`}
      >
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#0ea5e9_0,_transparent_50%),_radial-gradient(circle_at_bottom,_#22c55e_0,_transparent_55%)]">
          <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
            {children}
          </div>
        </div>

        {/* Global toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            success: {
              style: {
                background: '#0f172a',
                color: '#e5e7eb',
                border: '1px solid #22c55e',
              },
            },
            error: {
              style: {
                background: '#0f172a',
                color: '#e5e7eb',
                border: '1px solid #ef4444',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
