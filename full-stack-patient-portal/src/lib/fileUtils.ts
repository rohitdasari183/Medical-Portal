import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import type { FileValidationResult } from './types'

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads')

export async function ensureUploadsDir(): Promise<void> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true })
  console.log('📁 Uploads directory ready:', UPLOADS_DIR)
}

export function generateSecureFilename(originalName: string): string {
  const timestamp = Date.now()
  const randomHash = crypto.randomBytes(16).toString('hex')
  const ext = path.extname(originalName)
  return `${timestamp}-${randomHash}${ext}`
}

export function validatePDF(file: Buffer, maxSizeMB: number = 10): FileValidationResult {
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  const sizeMB = Math.round((file.length / (1024 * 1024)) * 100) / 100

  if (file.length > maxSizeBytes) {
    return { isValid: false, error: `File too large. Max ${maxSizeMB}MB.`, sizeMB }
  }

  const header = file.subarray(0, 4)
  if (!header.equals(Buffer.from('%PDF'))) {
    return { isValid: false, error: 'Invalid PDF file.', sizeMB }
  }

  return { isValid: true, sizeMB }
}

export async function saveFile(buffer: Buffer, filename: string): Promise<string> {
  await ensureUploadsDir()
  const diskPath = path.join(UPLOADS_DIR, filename)      // public/uploads/<file>
  await fs.writeFile(diskPath, buffer)
  return `/uploads/${filename}`                          // 🔑 what goes into DB
}

export async function deleteFile(filepath: string): Promise<boolean> {
  try {
    const relative = filepath.startsWith('/') ? filepath.slice(1) : filepath
    const fullPath = path.join(process.cwd(), 'public', relative) // public/uploads/<file>
    await fs.unlink(fullPath)
    console.log('🗑️  File deleted:', fullPath)
    return true
  } catch (error) {
    console.error('File delete error:', error)
    return false
  }
}

export async function fileExists(filepath: string): Promise<boolean> {
  try {
    const relative = filepath.startsWith('/') ? filepath.slice(1) : filepath
    const fullPath = path.join(process.cwd(), 'public', relative)
    await fs.access(fullPath)
    return true
  } catch {
    return false
  }
}
