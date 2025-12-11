'use client'

import { useState } from 'react'
import type { Document } from '@/lib/types'
import DocumentCard from './DocumentCard'
import { cn } from '@/utils/cn'
import toast from 'react-hot-toast'

interface DocumentListProps {
  documents: Document[]
  isLoading: boolean
  onSuccess: (message: string) => Promise<void>
  onError: (message: string) => void
}

export default function DocumentList({
  documents,
  isLoading,
  onSuccess,
  onError,
}: DocumentListProps) {
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null)

  const handleDownload = async (id: number) => {
    try {
      setProcessingId(id)
      const res = await fetch(`/api/download/${id}`)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to download file.')
      }
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'document.pdf'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Download started.')
    } catch (error: any) {
      onError(error.message || 'Something went wrong while downloading.')
    } finally {
      setProcessingId(null)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      setProcessingId(id)
      const res = await fetch(`/api/delete/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to delete document.')
      }
      await onSuccess('Document deleted successfully.')
    } catch (error: any) {
      onError(error.message || 'Something went wrong while deleting.')
    } finally {
      setProcessingId(null)
    }
  }

  const handleView = (doc: Document) => {
    setPreviewDoc(doc)
  }

  const closePreview = () => setPreviewDoc(null)

  return (
    <>
      <section className="flex h-full flex-col rounded-3xl border border-slate-700/80 bg-slate-900/95 p-6 shadow-2xl shadow-sky-900/40">
        <header className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-50">Your documents</h2>
            <p className="mt-1 text-xs text-slate-400">
              View, preview, download, or clean up your previously uploaded medical PDFs.
            </p>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-100 ring-1 ring-slate-600">
            {documents.length} file{documents.length !== 1 ? 's' : ''}
          </span>
        </header>

        {isLoading && (
          <p className="mt-2 text-xs text-sky-300">Loading your documents…</p>
        )}

        {!isLoading && documents.length === 0 && (
          <p className="mt-2 text-xs text-slate-400">
            No documents yet. Start by uploading a PDF on the left.
          </p>
        )}

        <ul className="mt-3 space-y-2 overflow-y-auto">
          {documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              isProcessing={processingId === doc.id}
              onDownload={() => handleDownload(doc.id)}
              onDelete={() => handleDelete(doc.id)}
              onView={() => handleView(doc)}
            />
          ))}
        </ul>
      </section>

      {/* Preview modal (simple, dark, non-transparent background) */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-700 bg-slate-900 p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-50">
                  {previewDoc.filename}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {(previewDoc.filesize / (1024 * 1024)).toFixed(2)} MB ·{' '}
                  {new Date(previewDoc.created_at).toLocaleString()}
                </p>
              </div>
              <button
                onClick={closePreview}
                className="rounded-2xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-slate-600 transition-all hover:bg-slate-700"
              >
                Close
              </button>
            </div>

            <div className="h-[70vh] rounded-2xl bg-slate-950">
              <iframe
                src={previewDoc.filepath}
                className="h-full w-full rounded-2xl"
                title={previewDoc.filename}
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
