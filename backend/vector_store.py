
import os

from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException
from pymongo import UpdateOne

from database import (
    chunks_collection,
    documents_collection
)

from embedding_service import (
    create_pdf_embeddings,
    EMBEDDING_DIMENSION
)


def store_pdf_embeddings(document_id):

    try:
        document_id = str(UUID(document_id))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID"
        )

    chunks = create_pdf_embeddings(document_id)

    if not chunks:
        raise HTTPException(
            status_code=422,
            detail="No PDF chunks found"
        )

    now = datetime.now(timezone.utc)

    chunks_collection.create_index(
        "chunk_id",
        unique=True
    )

    operations = []

    for chunk in chunks:

        operations.append(
            UpdateOne(
                {"chunk_id": chunk["chunk_id"]},
                {
                    "$set": {
                        **chunk,
                        "embedding_model": os.getenv(
                            "GEMINI_EMBEDDING_MODEL"
                        ),
                        "updated_at": now
                    }
                },
                upsert=True
            )
        )

    result = chunks_collection.bulk_write(
        operations
    )

    chunks_collection.delete_many({
        "document_id": document_id,
        "chunk_index": {"$gte": len(chunks)}
    })

    documents_collection.update_one(
        {"document_id": document_id},
        {
            "$set": {
                "total_chunks": len(chunks),
                "embedding_dimension": EMBEDDING_DIMENSION,
                "embedding_model": os.getenv(
                    "GEMINI_EMBEDDING_MODEL"
                ),
                "status": "processed",
                "updated_at": now
            }
        },
        upsert=True
    )

    return {
        "document_id": document_id,
        "total_chunks": len(chunks),
        "inserted": result.upserted_count,
        "updated": result.modified_count,
        "embedding_dimension": EMBEDDING_DIMENSION,
        "message": "Embeddings stored successfully"
    }
