
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile, HTTPException

from config import UPLOAD_DIR, MAX_FILE_SIZE


async def save_pdf(file: UploadFile) -> dict:

    filename = file.filename or ""

    # Validate file extension
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    # Read file with size limit
    content = await file.read(MAX_FILE_SIZE + 1)

    # Check empty file
    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    # Validate file size
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="PDF file size must not exceed 10 MB."
        )

    # Validate PDF signature
    if not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file."
        )

    # Generate unique document ID
    document_id = str(uuid4())

    # Generate safe storage filename
    stored_filename = f"{document_id}.pdf"

    file_path = UPLOAD_DIR / stored_filename

    # Save PDF
    file_path.write_bytes(content)

    return {
        "document_id": document_id,
        "filename": filename,
        "stored_filename": stored_filename,
        "size_bytes": len(content),
        "message": "PDF uploaded successfully"
    }
