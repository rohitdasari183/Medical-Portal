'use client'

import { useRef, useState, FormEvent } from 'react'
import { cn } from '@/utils/cn'

interface UploadFormProps {
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export default function UploadForm({ onSuccess, onError }: UploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null)

  const handleBrowseClick = () => fileInputRef.current?.click()

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setSelectedFileName(file.name)
  }

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragOver(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragOver(false)
    const file = event.dataTransfer.files?.[0]
    if (file && fileInputRef.current) {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(file)
      fileInputRef.current.files = dataTransfer.files
      setSelectedFileName(file.name)
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const file = fileInputRef.current?.files?.[0]

    if (!file) return onError('Please select a PDF file to upload.')
    if (file.type !== 'application/pdf') return onError('Only PDF files are allowed.')
    const maxSizeMB = 10
    if (file.size > maxSizeMB * 1024 * 1024) {
      return onError(`File size should not exceed ${maxSizeMB}MB.`)
    }

    try {
      setIsUploading(true)
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', { method: 'POST', body: formData })
      const json = await response.json()

      if (!response.ok || !json.success) {
        throw new Error(json.message || 'Upload failed')
      }

      setSelectedFileName(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      onSuccess('Document uploaded successfully.')
    } catch (error: any) {
      onError(error.message || 'Something went wrong during upload.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col gap-5 rounded-3xl border border-slate-700/80 bg-slate-900/95 p-6 shadow-2xl shadow-sky-900/40"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-50">Upload a medical PDF</h2>
        <p className="mt-1 text-xs text-slate-400">
          Drag and drop a prescription, lab report, or referral note. PDF files only.
        </p>

        <label
          className={cn(
            'mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-600 bg-slate-800/80 px-4 py-8 text-center transition-all',
            'hover:border-sky-400 hover:bg-slate-800',
            dragOver && 'border-sky-400 bg-slate-800 shadow-lg shadow-sky-500/40 scale-[1.01]'
          )}
          onClick={handleBrowseClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="inline-flex items-center justify-center rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/40">
            Drop PDF or click to browse
          </div>
          <p className="mt-3 text-sm font-medium text-slate-100">
            Drag & drop your PDF into this area
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Maximum size 10MB • One file per upload
          </p>
          {selectedFileName && (
            <p className="mt-3 truncate text-xs font-medium text-sky-200">
              Selected: <span className="text-slate-50">{selectedFileName}</span>
            </p>
          )}
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <button
        type="submit"
        disabled={isUploading}
        className={cn(
          'mt-auto inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/40 transition-all',
          'hover:from-sky-400 hover:to-emerald-400 hover:shadow-emerald-500/40',
          'disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:shadow-none'
        )}
      >
        {isUploading ? 'Uploading…' : 'Upload PDF'}
      </button>
    </form>
  )
}
