// API route for listing all uploaded documents
// Returns all documents with formatted file sizes and dates
import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import type { DocumentsResponse, Document } from '@/lib/types'

export async function GET() {
  try {
    const result = await query<Document>(`
      SELECT id, filename, filepath, filesize, created_at 
      FROM documents 
      ORDER BY created_at DESC
    `)

    // Format file sizes and dates for frontend display
    const documents = result.rows.map(doc => ({
      ...doc,
      filesizeMB: (doc.filesize / (1024 * 1024)).toFixed(2) + ' MB',
      uploadDate: new Date(doc.created_at).toLocaleDateString()
    }))

    return NextResponse.json<DocumentsResponse>(
      { 
        success: true, 
        data: documents,
        message: 'Documents fetched successfully' 
      }
    )

  } catch (error) {
    console.error('List documents error:', error)
    return NextResponse.json<DocumentsResponse>(
      { 
        success: false, 
        message: 'Failed to fetch documents',
        error: 'Database error' 
      },
      { status: 500 }
    )
  }
}
