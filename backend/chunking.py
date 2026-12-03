import os
from dotenv import load_dotenv
from pdf_utils import extract_pdf_text

load_dotenv()

CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "1000"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "200"))


def split_text(text):
    if not 0 <= CHUNK_OVERLAP < CHUNK_SIZE:
        raise ValueError("Invalid chunk configuration")

    chunks = []
    start = 0

    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))
        chunk = text[start:end]

        if chunk.strip():
            chunks.append(chunk)

        if end == len(text):
            break

        start = end - CHUNK_OVERLAP

    return chunks


def create_pdf_chunks(document_id):
    pdf_data = extract_pdf_text(document_id)
    chunks = []

    for page in pdf_data["pages"]:
        for text in split_text(page["text"]):
            index = len(chunks)

            chunks.append({
                "chunk_id": f"{document_id}_{index}",
                "document_id": document_id,
                "chunk_index": index,
                "page_number": page["page_number"],
                "text": text
            })

    return chunks