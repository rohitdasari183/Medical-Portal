// Shared TypeScript types for the patient portal application
// Ensures type safety across frontend and backend

export interface Document {
  id: number
  filename: string
  filepath: string
  filesize: number
  created_at: string // ISO date string
  filesizeMB?: string // Computed for display (MB)
  uploadDate?: string // Formatted date for display
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message: string
  error?: string
}

export interface UploadResponse extends ApiResponse<Document> {}
export interface DocumentsResponse extends ApiResponse<Document[]> {}

// File validation result type
export interface FileValidationResult {
  isValid: boolean
  error?: string
  sizeMB: number  // Keep as number for calculations
}
