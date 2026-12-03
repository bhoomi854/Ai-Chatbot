
import logging

from fastapi import FastAPI, HTTPException
from google.genai import errors

from config import GEMINI_MODEL
from schemas import ChatRequest, ChatResponse
from gemini_service import generate_answer

from fastapi import UploadFile, File

from schemas import PDFUploadResponse

from pdf_service import save_pdf

from pdf_utils import extract_pdf_text

from schemas import PDFExtractResponse

from fastapi.middleware.cors import CORSMiddleware

import os
from pymongo import MongoClient
from dotenv import load_dotenv
from fastapi import HTTPException

from chunking import create_pdf_chunks

from embedding_service import create_pdf_embeddings
from google.genai.errors import APIError
from fastapi import HTTPException

from vector_store import store_pdf_embeddings
from pymongo.errors import PyMongoError
from google.genai.errors import APIError
from fastapi import HTTPException


logger = logging.getLogger(__name__)


app = FastAPI(
    title="Single PDF AI Chatbot",
    description="Backend API for PDF-based AI Chatbot",
    version="1.0.0"
)


# Allowed frontend origins

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

# Configure CORS middleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"]
)



@app.get("/")
def home():
    return {
        "message": "Welcome to Single PDF AI Chatbot"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "message": "Backend server is running"
    }


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):

    try:
        answer = generate_answer(request.question)

        return ChatResponse(
            question=request.question,
            answer=answer,
            model=GEMINI_MODEL
        )

    except errors.APIError as error:

        logger.warning(
            "Gemini API error. Status: %s",
            error.code
        )

        if error.code == 429:
            raise HTTPException(
                status_code=429,
                detail="Gemini quota exceeded. Please try again later."
            )

        raise HTTPException(
            status_code=502,
            detail="Gemini API request failed. Check backend configuration."
        )

    except Exception as error:

        logger.error(
            "Chat error: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate an AI response."
        )


@app.post(
    "/upload-pdf",
    response_model=PDFUploadResponse,
    status_code=201
)
async def upload_pdf(
    file: UploadFile = File(...)
):

    try:

        result = await save_pdf(file)

        return result

    except HTTPException:
        raise

    except Exception as error:

        logger.error(
            "PDF upload error: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to upload PDF."
        )

    finally:
        await file.close()


@app.get(
    "/extract-pdf/{document_id}",
    response_model=PDFExtractResponse
)
def extract_pdf(document_id: str):

    try:

        result = extract_pdf_text(document_id)

        return result

    except HTTPException:
        raise

    except Exception as error:

        logger.error(
            "PDF extraction error: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to extract PDF text."
        )

@app.get("/health/database")
def database_health():
    load_dotenv()

    try:
        uri = os.getenv("MONGODB_URI")

        if not uri:
            raise ValueError("MongoDB URI is missing")

        with MongoClient(
            uri,
            serverSelectionTimeoutMS=5000
        ) as client:

            client.admin.command("ping")

        return {
            "status": "connected",
            "database": "MongoDB Atlas",
            "message": "Database connection successful"
        }

    except Exception as e:
        print("Database health check failed:", type(e).__name__)

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )   

@app.get("/chunk-pdf/{document_id}")
def chunk_pdf(document_id: str):
    chunks = create_pdf_chunks(document_id)

    return {
        "document_id": document_id,
        "total_chunks": len(chunks),
        "chunks": chunks
    }   


@app.post("/embed-pdf/{document_id}")
def embed_pdf(document_id: str):
    try:
        chunks = create_pdf_embeddings(document_id)

        return {
            "document_id": document_id,
            "total_embeddings": len(chunks),
            "embedding_dimension": len(
                chunks[0]["embedding"]
            ) if chunks else 0,
            "message": "Embeddings generated successfully",
            "sample_embedding": (
                chunks[0]["embedding"][:10]
                if chunks else []
            )
        }

    except HTTPException:
        raise

    except APIError as e:
        print("Embedding API error:", e.code)

        raise HTTPException(
            status_code=429 if e.code == 429 else 502,
            detail="Gemini embedding API request failed"
        )

    except Exception as e:
        print("Embedding error:", type(e).__name__)

        raise HTTPException(
            status_code=500,
            detail="Embedding generation failed"
        )


@app.post("/process-pdf/{document_id}")
def process_pdf(document_id: str):

    try:
        return store_pdf_embeddings(document_id)

    except HTTPException:
        raise

    except APIError as e:
        print("Gemini API error:", e.code)

        raise HTTPException(
            status_code=429 if e.code == 429 else 502,
            detail="Embedding API request failed"
        )

    except PyMongoError as e:
        print("MongoDB error:", type(e).__name__)

        raise HTTPException(
            status_code=503,
            detail="MongoDB operation failed"
        )

    except Exception as e:
        print("Processing error:", type(e).__name__)

        raise HTTPException(
            status_code=500,
            detail="PDF processing failed"
        )
