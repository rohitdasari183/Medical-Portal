// Lightweight, static notification helper.
// Uses a portal-like fixed banner at the top-right of the screen.
'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils/cn'

type NotificationType = 'success' | 'error'

let externalShow: ((msg: string, type: NotificationType) => void) | null = null

export default function NotificationRoot() {
  const [message, setMessage] = useState<string | null>(null)
  const [type, setType] = useState<NotificationType>('success')

  useEffect(() => {
    // Connect global show function so other components can trigger notifications
    externalShow = (msg: string, kind: NotificationType) => {
      setMessage(msg)
      setType(kind)
      // Auto-hide after 3 seconds
      setTimeout(() => setMessage(null), 3000)
    }

    return () => {
      externalShow = null
    }
  }, [])

  if (typeof document === 'undefined') return null
  if (!message) return null

  const content = (
    <div className="fixed right-4 top-4 z-50">
      <div
        className={cn(
          'rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur',
          type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-red-200 bg-red-50 text-red-800'
        )}
      >
        {message}
      </div>
    </div>
  )

  return createPortal(content, document.body)
}

// Static helper to trigger notifications from anywhere in client components
NotificationRoot.show = (msg: string, type: NotificationType) => {
  if (externalShow) externalShow(msg, type)
}

// TypeScript declaration for static method
export const Notification = {
  show: (msg: string, type: NotificationType) => {
    if (externalShow) externalShow(msg, type)
  },
}
