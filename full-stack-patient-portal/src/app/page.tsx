'use client'

import { useEffect, useState } from 'react'
import PatientPortal from '@/components/page/PatientPortal'
import type { Document } from '@/lib/types'

export default function HomePage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDocuments = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const res = await fetch('/api/documents')
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch documents')
      }
      setDocuments(json.data || [])
    } catch (err: any) {
      setError(err.message || 'Something went wrong while loading documents')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  return (
    <main className="space-y-6">
      <section className="rounded-3xl bg-slate-900/95 px-7 py-6 shadow-2xl shadow-sky-900/40 ring-1 ring-sky-700/50">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Patient Document Portal
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Upload, preview, download, and clean up your medical PDFs in a crisp, modern workspace.
        </p>
      </section>

      {error && (
        <div className="rounded-2xl border border-red-500/60 bg-red-950/80 px-4 py-3 text-sm text-red-100 shadow-lg">
          {error}
        </div>
      )}

      <PatientPortal
        documents={documents}
        isLoading={isLoading}
        error={error}
        onRefresh={fetchDocuments}
        onError={setError}
      />
    </main>
  )
}
