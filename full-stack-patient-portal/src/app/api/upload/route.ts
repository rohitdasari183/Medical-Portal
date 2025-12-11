// API route for uploading PDF documents
// Validates PDF, saves to filesystem, stores metadata in PostgreSQL
import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { validatePDF, saveFile, generateSecureFilename } from '@/lib/fileUtils'
import type { UploadResponse } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    // Parse multipart form data and extract file
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json<UploadResponse>(
        { success: false, message: 'No file provided', error: 'No file' },
        { status: 400 }
      )
    }

    // Convert File to Buffer for validation
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Validate PDF file (type and size)
    const validation = validatePDF(buffer)
    if (!validation.isValid) {
      return NextResponse.json<UploadResponse>(
        { 
          success: false, 
          message: validation.error || 'Invalid file',
          error: validation.error 
        },
        { status: 400 }
      )
    }

    // Generate secure filename and save file
    const secureFilename = generateSecureFilename(file.name)
    const publicPath = await saveFile(buffer, secureFilename)

    // Save metadata to PostgreSQL
    const result = await query(
      `INSERT INTO documents (filename, filepath, filesize) 
       VALUES ($1, $2, $3) 
       RETURNING id, filename, filepath, filesize, created_at`,
      [file.name, publicPath, buffer.length]
    )

    const document = result.rows[0]

    return NextResponse.json<UploadResponse>(
      { 
        success: true, 
        data: document,
        message: 'Document uploaded successfully'
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json<UploadResponse>(
      { 
        success: false, 
        message: 'Upload failed', 
        error: 'Internal server error' 
      },
      { status: 500 }
    )
  }
}
