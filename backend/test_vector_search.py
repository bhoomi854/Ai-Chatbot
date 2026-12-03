
import os

from database import chunks_collection

INDEX_NAME = os.getenv(
    "VECTOR_INDEX_NAME",
    "pdf_vector_index"
)


def test_vector_search():

    chunk = chunks_collection.find_one({
        "embedding_model": os.getenv(
            "GEMINI_EMBEDDING_MODEL"
        ),
        "embedding": {"$exists": True}
    })

    if not chunk:
        print("No matching embeddings found.")
        return

    pipeline = [
        {
            "$vectorSearch": {
                "index": INDEX_NAME,
                "path": "embedding",
                "queryVector": chunk["embedding"],
                "numCandidates": 100,
                "limit": 3,
                "filter": {
                    "document_id": chunk["document_id"],
                    "embedding_model": chunk["embedding_model"]
                }
            }
        },
        {
            "$project": {
                "_id": 0,
                "chunk_id": 1,
                "document_id": 1,
                "page_number": 1,
                "text": 1,
                "score": {
                    "$meta": "vectorSearchScore"
                }
            }
        }
    ]

    results = list(
        chunks_collection.aggregate(pipeline)
    )

    print("Total results:", len(results))

    for result in results:
        print("\nPage:", result["page_number"])
        print("Score:", result["score"])
        print("Text:", result["text"][:200])


if __name__ == "__main__":
    test_vector_search()
