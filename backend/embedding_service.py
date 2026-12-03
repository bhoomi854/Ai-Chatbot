
import os
import math

from dotenv import load_dotenv
from google import genai
from google.genai import types
from chunking import create_pdf_chunks

load_dotenv()

EMBEDDING_MODEL = os.getenv(
    "GEMINI_EMBEDDING_MODEL"
)

EMBEDDING_DIMENSION = int(
    os.getenv("EMBEDDING_DIMENSION", "768")
)

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def generate_embedding(
    text,
    task_type="RETRIEVAL_DOCUMENT"
):
    response = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=text,
        config=types.EmbedContentConfig(
            task_type=task_type,
            output_dimensionality=EMBEDDING_DIMENSION
        )
    )

    vector = list(response.embeddings[0].values)

    if len(vector) != EMBEDDING_DIMENSION:
        raise ValueError("Invalid embedding dimension")

    norm = math.sqrt(sum(x * x for x in vector))

    if not math.isfinite(norm) or norm == 0:
        raise ValueError("Invalid embedding vector")

    return [x / norm for x in vector]


def create_pdf_embeddings(document_id):
    chunks = create_pdf_chunks(document_id)

    for chunk in chunks:
        chunk["embedding"] = generate_embedding(
            chunk["text"]
        )

    return chunks
