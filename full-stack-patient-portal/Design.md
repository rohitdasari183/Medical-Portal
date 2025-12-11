# Patient Document Portal – Design Document

## 1. Tech Stack Choices

### Q1. Frontend Framework – What and Why?

**Framework used:** Next.js 16 (React + App Router) with TypeScript and Tailwind CSS.

**Why this choice:**

- Next.js App Router gives a modern file‑system–based routing structure and a simple way to co-locate UI and API logic in a single project, which is perfect for a compact full‑stack assignment.[web:2]
- TypeScript provides compile‑time safety for API contracts, DB responses, and component props, which reduces runtime bugs in a CRUD‑style app.
- Tailwind CSS allows building a clean, “healthcare‑style” UI quickly with utility classes, while keeping the JSX readable and avoiding scattered CSS files.[web:41]

Overall, this stack lets the project stay small and focused but still feels close to how a production React app would be structured.

---

### Q2. Backend Framework – What and Why?

**Framework used:** Next.js API Route Handlers (built‑in backend).

**Why this choice:**

- The API is implemented using `src/app/api/.../route.ts` handlers. This keeps the backend in the same codebase as the UI, which is ideal for a self‑contained assignment.[web:8][web:11]
- No separate Express or NestJS server is needed. This reduces setup overhead but still allows building clear REST endpoints (upload, list, download, delete).
- Route handlers integrate well with the Next.js runtime and server‑side environment, making file handling and DB access straightforward.

The result is a minimal yet fully functional backend that exposes the required REST endpoints while staying easy to reason about.

---

### Q3. Database – What and Why?

**Database used:** PostgreSQL (accessed with the `pg` library).

**Why PostgreSQL:**

- PostgreSQL is a robust relational database that handles structured data (like document metadata) very well, and is widely used in production environments.[web:19]
- It integrates easily with Next.js using the `pg` client and connection pooling. For this app, only a single table (`documents`) is needed, which keeps the schema small but clear.
- Using PostgreSQL instead of an in‑memory store or a JSON file makes it easy to migrate this assignment into a real multi‑user system later.

Table used:

CREATE TABLE IF NOT EXISTS documents (
id SERIAL PRIMARY KEY,
filename VARCHAR(255) NOT NULL,
filepath VARCHAR(500) NOT NULL,
filesize INTEGER NOT NULL,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


---

### Q4. Scaling to 1,000 Users – What Would Change?

If this portal needed to serve around 1,000 (or more) real users:

- **Authentication and authorization**
  - Introduce a proper auth system (e.g., NextAuth or a custom JWT flow) so documents are scoped per user instead of a single shared list.
  - Add a `user_id` column to the `documents` table and enforce row‑level security per user.

- **File storage**
  - Move from local `public/uploads` to external object storage (e.g., S3, GCS, or Azure Blob).
  - Store only file keys / URLs in the DB, not relative local paths.

- **Database and performance**
  - Add indexes on `(user_id, created_at)` for faster queries.
  - Use connection pooling carefully (e.g., PgBouncer) if many concurrent requests appear.
  - Consider simple pagination for the documents list to avoid loading huge result sets at once.

- **Reliability**
  - Add server‑side input validation and more robust error handling / logging.
  - Optionally implement background jobs for heavy tasks (e.g., virus scanning, generating previews) if the scope grows.

For 1,000 users the current design is already close, but these changes would make the system safer and more maintainable.

---

## 2. Architecture Overview

### 2.1 High‑Level Flow

- **Frontend (Next.js App Router + React)**
  - Renders a single main page (`/`) with:
    - A PDF upload form.
    - A list of all uploaded documents with download and delete actions.

- **Backend (Next.js API Routes)**
  - Exposes RESTful endpoints under `/api`:
    - `POST /api/upload` – upload PDF.
    - `GET /api/documents` – list all documents.
    - `GET /api/download/[id]` – download a specific file.
    - `DELETE /api/delete/[id]` – delete a specific file.

- **Database (PostgreSQL)**
  - Stores metadata in `documents` table:
    - `id`, `filename`, `filepath`, `filesize`, `created_at`.

- **File Storage (Local uploads folder)**
  - Physical PDF content is stored under `public/uploads`.
  - Files are referenced by their `filepath` column in the `documents` table.

---

### 2.2 Simple Architecture Diagram (Text)

- **Browser (Patient)**
  - Interacts with the UI at `GET /`.
  - Triggers actions via:
    - `POST /api/upload`
    - `GET /api/documents`
    - `GET /api/download/:id`
    - `DELETE /api/delete/:id`

- **Next.js App**
  - **UI Layer**
    - React components (UploadForm, DocumentList, etc.).
  - **API Layer**
    - Route handlers in `src/app/api/...`.
  - **Lib Layer**
    - `db.ts` (PostgreSQL pool and query helper).
    - `fileUtils.ts` (save, validate, delete files).

- **PostgreSQL**
  - Stores document metadata.
- **File System**
  - Stores PDF files in `public/uploads`.

---

## 3. API Specification

### 3.1 `POST /api/upload`

- **Description:** Upload a single PDF file and store its metadata.
- **Request:**
  - Content-Type: `multipart/form-data`
  - Field: `file` (PDF only, max 10MB)
- **Sample Request:**

curl -X POST http://localhost:3000/api/upload
-F "file=@sample.pdf"

text

- **Sample Response (JSON):**

{
"success": true,
"message": "Document uploaded successfully",
"data": {
"id": 1,
"filename": "sample.pdf",
"filepath": "/uploads/1728654321-abcdef1234567890.pdf",
"filesize": 345678,
"created_at": "2025-12-10T18:00:00.000Z"
}
}


---

### 3.2 `GET /api/documents`

- **Description:** List all uploaded documents (metadata only).
- **Sample Request:**

curl http://localhost:3000/api/documents

text

- **Sample Response:**

{
"success": true,
"message": "Documents fetched successfully",
"data": [
{
"id": 1,
"filename": "sample.pdf",
"filepath": "/uploads/1728654321-abcdef1234567890.pdf",
"filesize": 345678,
"created_at": "2025-12-10T18:00:00.000Z",
"filesizeMB": "0.33 MB",
"uploadDate": "12/10/2025"
}
]
}


---

### 3.3 `GET /api/download/:id`

- **Description:** Download the actual PDF file with the given `id`.
- **Sample Request:**

curl -X GET http://localhost:3000/api/download/1 --output downloaded.pdf

text

- **Response:**
  - Status: `200 OK` if found.
  - Headers:
    - `Content-Type: application/pdf`
    - `Content-Disposition: attachment; filename="sample.pdf"`
  - Body: Binary PDF content.

If not found, a JSON error with `404` is returned.

---

### 3.4 `DELETE /api/delete/:id`

- **Description:** Delete a document’s database record and its file from disk.
- **Sample Request:**
curl -X DELETE http://localhost:3000/api/delete/1

text

- **Sample Response:**

{
"success": true,
"message": "Document deleted successfully"
}

If the ID does not exist, a JSON error with `404` is returned.

---

## 4. Data Flow Description

### Q5. What happens when a file is uploaded?

1. The user picks or drags a PDF into the upload form on the main page.
2. The frontend validates:
   - Only one file is selected.
   - MIME type is `application/pdf`.
   - File size ≤ 10MB.
3. The browser sends a `POST /api/upload` request with `multipart/form-data`.
4. The upload API handler:
   - Reads the file into a buffer.
   - Validates again on the server (size and PDF magic bytes).
   - Generates a secure random filename and saves the file into `public/uploads`.
   - Inserts a metadata row into the `documents` table with filename, path, size, and timestamp.
5. The API sends back a JSON response with the inserted row.
6. The frontend:
   - Shows a success notification.
   - Refreshes the document list by calling `GET /api/documents`.

---

### Q5. What happens when a file is downloaded?

1. The user clicks “Download” next to a document.
2. The frontend calls `GET /api/download/:id`.
3. The download handler:
   - Fetches the row from `documents` by `id`.
   - Builds the full path inside `public/uploads`.
   - Reads the file from disk.
   - Returns a `200` response with `Content-Type: application/pdf` and an `attachment` header so the browser downloads it.
4. The browser saves or opens the file depending on the user’s settings.

---

## 5. Assumptions

### Q6. Assumptions made while building

- **Single user / no auth:** The app assumes a single logical user as specified in the assignment. All documents are visible to whoever can access the UI.[file:1]
- **File type and size:**
  - Only PDF files are allowed.
  - Maximum file size is 10MB per upload, configurable via environment.
- **Local environment:**
  - The app is intended to run locally with PostgreSQL accessible on `localhost`.
  - File storage is local (`public/uploads`) and not shared across servers.
- **Concurrency:**
  - Expected load is low (assignment scope). Basic connection pooling is enough.
  - No explicit optimistic/pessimistic locking is implemented since documents are independent.
- **Error handling:**
  - Errors are returned as simple JSON messages for clarity.
  - UI shows straightforward success/error toasts; no advanced retry logic is implemented.

This keeps the implementation focused on clear full‑stack fundamentals rather than production‑grade features.


