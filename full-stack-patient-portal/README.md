# Patient Document Portal

A simple full‑stack patient portal where users can upload, view, download, and delete their medical documents (PDFs).  
Built with **Next.js 16 (App Router) + TypeScript + Tailwind CSS + PostgreSQL** as part of a full‑stack developer assessment.[file:1]

---

## 🔧 Tech Stack

- **Frontend**
  - Next.js 16 (App Router, TypeScript)[web:2]
  - React 18
  - Tailwind CSS

- **Backend**
  - Next.js Route Handlers (`src/app/api/.../route.ts`)
  - Node.js file system operations for uploads

- **Database**
  - PostgreSQL (local instance)
  - `pg` Node client (no ORM)

- **Dev Tools**
  - pgAdmin4 for DB management[web:46]
  - npm / Node.js

---

## ✨ Features

- Upload a PDF file via drag & drop or file picker.
- Client‑side and server‑side validations (PDF only, max 10MB).
- View all uploaded documents with:
  - File name
  - File size (MB)
  - Upload date
- Download any document with a single click.
- Delete a document (removes both DB record and file from disk).
- Clean, responsive UI styled with Tailwind CSS.
- Clear API responses with success and error messages.

---

## 📂 Project Structure

full-stack-patient-portal/
├── public/
│ └── uploads/ # Stored PDF files
├── src/
│ ├── app/
│ │ ├── globals.css # Global styles
│ │ ├── layout.tsx # Root layout
│ │ ├── page.tsx # Main patient portal page
│ │ └── api/
│ │ ├── upload/route.ts # POST /api/upload
│ │ ├── documents/route.ts# GET /api/documents
│ │ ├── download/[id]/route.ts # GET /api/download/:id
│ │ └── delete/[id]/route.ts # DELETE /api/delete/:id
│ ├── components/
│ │ ├── page/PatientPortal.tsx # Main container component
│ │ └── ui/
│ │ ├── UploadForm.tsx # Upload form
│ │ ├── DocumentList.tsx # Documents list
│ │ ├── DocumentCard.tsx # Single document row
│ │ └── Notification.tsx # Toast notifications
│ ├── lib/
│ │ ├── db.ts # PostgreSQL pool + query helper
│ │ ├── fileUtils.ts # File save/validation/delete helpers
│ │ └── types.ts # Shared TypeScript types
│ └── utils/
│ └── cn.ts # Tailwind className utility
├── design.md # Design and reasoning
├── README.md # This file
├── setup-db.sql # DB table creation script
├── .env.local # Local environment variables
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json


---

## 🚀 Getting Started (Local Setup)

### 1. Prerequisites

- Node.js (LTS)
- npm
- PostgreSQL installed locally
- pgAdmin4 (optional but recommended)

### 2. Clone and install

git clone <your-repo-url> full-stack-patient-portal
cd full-stack-patient-portal
npm install

text

### 3. Set up PostgreSQL database

1. Create a new database named `patient_portal` in pgAdmin4.
2. Run the schema script:

   - Open pgAdmin4 → select `patient_portal` → **Query Tool**.[web:50]
   - Execute:

CREATE TABLE IF NOT EXISTS documents (
id SERIAL PRIMARY KEY,
filename VARCHAR(255) NOT NULL,
filepath VARCHAR(500) NOT NULL,
filesize INTEGER NOT NULL,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_documents_created_at
ON documents (created_at);

text

### 4. Configure environment

Create `.env.local` in the project root:

DATABASE_URL=postgresql://postgres:admin@localhost:5432/patient_portal
MAX_FILE_SIZE=10485760
UPLOADS_PATH=./public/uploads
NODE_ENV=development

text

Adjust username/password/host if your setup differs.[web:19]

### 5. Create uploads folder

mkdir -p public/uploads

text

### 6. Run the app

npm run dev

text

Open your browser at:

http://localhost:3000

text

The main patient portal UI will load automatically from `src/app/page.tsx`.[web:2]

---

## 🧭 Usage Guide (Workflow)

### 1. Upload a PDF

- On the left card, click the upload area or drag a PDF from your file system.
- Click **“Upload PDF”**.
- A notification appears when the upload succeeds.
- The right side document list updates with the new file entry.

### 2. View documents

- The **“Your documents”** card shows:
  - Total number of uploaded files.
  - Each document’s name, size, and upload date.
- Data is always fetched from the `documents` table via `GET /api/documents`.

### 3. Download a document

- Click **“Download”** next to a document.
- The browser downloads the PDF served by `GET /api/download/:id`.

### 4. Delete a document

- Click **“Delete”** on a document row.
- The app:
  - Calls `DELETE /api/delete/:id`.
  - Removes the record from PostgreSQL.
  - Deletes the file from `public/uploads` if it exists.
- The UI list refreshes and shows a success notification.

---

## 🌐 API Endpoints (Quick Reference)

| Endpoint               | Method | Description                    |
|------------------------|--------|--------------------------------|
| `/api/upload`          | POST   | Upload a single PDF           |
| `/api/documents`       | GET    | List all documents            |
| `/api/download/:id`    | GET    | Download file with given ID   |
| `/api/delete/:id`      | DELETE | Delete file and its metadata  |

### Example: Upload via `curl`

curl -X POST http://localhost:3000/api/upload
-F "file=@sample.pdf"

text

### Example: List documents

curl http://localhost:3000/api/documents

text

---

## ✅ Assignment Mapping

This project covers the assessment requirements as follows:[file:1]

- **Frontend**
  - Upload form with PDF validation.
  - List of all uploaded files.
  - Download and delete buttons for each file.
  - User‑friendly success/failure messages.

- **Backend**
  - Handles upload, list, download, and delete via REST endpoints.
  - Stores files under `public/uploads`.
  - Stores metadata in PostgreSQL.

- **Design Document**
  - `design.md` explains:
    - Tech stack choices.
    - Architecture and data flow.
    - API specification with examples.
    - Assumptions and scaling thoughts.

- **Documentation**
  - `README.md` provides:
    - Project overview.
    - Exact local setup steps.
    - Example API calls.

---

## 📜 Notes on Intellectual Property

This implementation and documentation are written in original wording and do not reproduce any proprietary text from external sources or the assessment prompt.  
It is intended purely for learning, demonstration, and interview/test preparation purposes, while respecting intellectual property and copyright.