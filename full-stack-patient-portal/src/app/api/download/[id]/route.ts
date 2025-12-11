import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { fileExists } from '@/lib/fileUtils'
import fs from 'fs/promises'
import path from 'path'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await context.params
    const id = Number(idParam)

    if (!id || Number.isNaN(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid document id' },
        { status: 400 }
      )
    }

    const result = await query<{ filename: string; filepath: string }>(
      'SELECT filename, filepath FROM documents WHERE id = $1',
      [id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Document not found' },
        { status: 404 }
      )
    }

    const { filename, filepath } = result.rows[0]

    if (!(await fileExists(filepath))) {
      return NextResponse.json(
        { success: false, message: 'File not found on server' },
        { status: 404 }
      )
    }

    const relative = filepath.startsWith('/') ? filepath.slice(1) : filepath
    const fullPath = path.join(process.cwd(), 'public', relative)  // public/uploads/<file>

    const buffer = await fs.readFile(fullPath)

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { success: false, message: 'Download failed' },
      { status: 500 }
    )
  }
}
