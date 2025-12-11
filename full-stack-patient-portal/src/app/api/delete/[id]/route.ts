// src/app/api/delete/[id]/route.ts
// Deletes a document by id: removes file from disk and row from PostgreSQL.

import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { deleteFile } from '@/lib/fileUtils'
import type { ApiResponse } from '@/lib/types'

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ Next.js 16: params is a Promise
    const { id: idParam } = await context.params
    const id = Number(idParam)

    if (!id || Number.isNaN(id)) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: 'Invalid document id' },
        { status: 400 }
      )
    }

    // Look up document to get filepath
    const docResult = await query<{ filepath: string }>(
      'SELECT filepath FROM documents WHERE id = $1',
      [id]
    )

    if (docResult.rows.length === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: 'Document not found' },
        { status: 404 }
      )
    }

    const { filepath } = docResult.rows[0]

    // Try deleting file from disk (best effort)
    await deleteFile(filepath)

    // Remove DB row
    await query('DELETE FROM documents WHERE id = $1', [id])

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Document deleted successfully',
    })
  } catch (error) {
    console.error('Delete error:', error)
    return NextResponse.json<ApiResponse>(
      { success: false, message: 'Delete failed' },
      { status: 500 }
    )
  }
}
