
from uuid import UUID

from pypdf import PdfReader
from pypdf.errors import PdfReadError
from fastapi import HTTPException

from config import UPLOAD_DIR


def extract_pdf_text(document_id: str) -> dict:

    # Validate document ID
    try:
        document_id = str(UUID(document_id))

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID."
        )

    # Locate uploaded PDF
    file_path = UPLOAD_DIR / f"{document_id}.pdf"

    # Check whether PDF exists
    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="PDF document not found."
        )

    try:

        reader = PdfReader(file_path)

        # Reject encrypted PDFs
        if reader.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Password-protected PDFs are not supported."
            )

        total_pages = len(reader.pages)

        page_data = []
        text_parts = []

        # Extract text from each page
        for page_number, page in enumerate(
            reader.pages,
            start=1
        ):

            page_text = page.extract_text() or ""

            page_text = page_text.strip()

            page_data.append({
                "page_number": page_number,
                "text": page_text,
                "characters": len(page_text)
            })

            if page_text:
                text_parts.append(page_text)

        # Combine all extracted text
        full_text = "\n\n".join(text_parts)

        # Check whether text is available
        if not full_text.strip():
            raise HTTPException(
                status_code=422,
                detail=(
                    "No extractable text found. "
                    "The PDF may be scanned or image-based."
                )
            )

        return {
            "document_id": document_id,
            "total_pages": total_pages,
            "total_characters": len(full_text),
            "total_words": len(full_text.split()),
            "text": full_text,
            "pages": page_data,
            "message": "PDF text extracted successfully"
        }

    except PdfReadError:
        raise HTTPException(
            status_code=400,
            detail="Unable to read the PDF. It may be corrupted."
        )
