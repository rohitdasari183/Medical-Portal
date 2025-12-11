'use client'

import type { Document } from '@/lib/types'
import { cn } from '@/utils/cn'

interface DocumentCardProps {
  document: Document
  onDownload: () => Promise<void>
  onDelete: () => Promise<void>
  onView: () => void
  isProcessing?: boolean
}

export default function DocumentCard({
  document,
  onDownload,
  onDelete,
  onView,
  isProcessing,
}: DocumentCardProps) {
  return (
    <li
      className={cn(
        'flex items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/95 px-4 py-3',
        'shadow-lg shadow-sky-900/40 transition-all hover:-translate-y-[1px] hover:border-sky-500/60 hover:shadow-sky-600/40'
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-50">
          {document.filename}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          {document.filesizeMB ??
            `${(document.filesize / (1024 * 1024)).toFixed(2)} MB`}{' '}
          · {document.uploadDate ?? new Date(document.created_at).toLocaleDateString()}
        </p>
      </div>

      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={onView}
          disabled={isProcessing}
          className="rounded-2xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/40 transition-all hover:bg-sky-500 hover:text-slate-950 hover:ring-sky-400 disabled:opacity-60"
        >
          View
        </button>
        <button
          type="button"
          disabled={isProcessing}
          onClick={onDownload}
          className="rounded-2xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/40 transition-all hover:bg-emerald-500 hover:text-slate-950 hover:ring-emerald-400 disabled:opacity-60"
        >
          Download
        </button>
        <button
          type="button"
          disabled={isProcessing}
          onClick={onDelete}
          className="rounded-2xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-red-300 ring-1 ring-red-500/40 transition-all hover:bg-red-500 hover:text-slate-950 hover:ring-red-400 disabled:opacity-60"
        >
          Delete
        </button>
      </div>
    </li>
  )
}
