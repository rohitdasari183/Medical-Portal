'use client'

import UploadForm from '@/components/ui/UploadForm'
import DocumentList from '@/components/ui/DocumentList'
import type { Document } from '@/lib/types'
import toast from 'react-hot-toast'

interface PatientPortalProps {
  documents: Document[]
  isLoading: boolean
  error: string | null
  onRefresh: () => Promise<void>
  onError: (msg: string | null) => void
}

export default function PatientPortal({
  documents,
  isLoading,
  error,
  onRefresh,
  onError,
}: PatientPortalProps) {
  const handleSuccess = async (message: string) => {
    await onRefresh()
    toast.success(message)
  }

  const handleError = (message: string) => {
    onError(message)
    toast.error(message)
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.15fr,1.35fr]">
      <UploadForm onSuccess={handleSuccess} onError={handleError} />
      <DocumentList
        documents={documents}
        isLoading={isLoading}
        onSuccess={handleSuccess}
        onError={handleError}
      />
    </section>
  )
}
