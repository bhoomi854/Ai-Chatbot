from database import chunks_collection
from pprint import pprint

print("Collection:", chunks_collection.full_name)

print("Total chunks:",
      chunks_collection.count_documents({}))

print("Total embeddings:",
      chunks_collection.count_documents({
          "embedding": {"$exists": True}
      }))

chunk = chunks_collection.find_one({
    "embedding": {"$exists": True}
})

if chunk is None:
    print("No embeddings found in MongoDB.")
else:
    print("Document ID:", chunk.get("document_id"))
    print("Embedding model:", chunk.get("embedding_model"))
    print("Dimensions:", len(chunk["embedding"]))

print("\nVector Search Indexes:")

pprint(list(chunks_collection.list_search_indexes()))