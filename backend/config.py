
import os
from pathlib import Path
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")


# Gemini configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL")


# MongoDB configuration
MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_DB_NAME = os.getenv(
    "MONGODB_DB_NAME",
    "single_pdf_chatbot"
)


# Validate Gemini configuration
if not GEMINI_API_KEY or GEMINI_API_KEY == "YOUR_ACTUAL_GEMINI_API_KEY":
    raise ValueError("GEMINI_API_KEY is missing or not configured.")

if not GEMINI_MODEL:
    raise ValueError("GEMINI_MODEL is missing.")


# Validate MongoDB configuration
if not MONGODB_URI:
    raise ValueError("MONGODB_URI is missing.")


# PDF upload configuration
UPLOAD_DIR = BASE_DIR / "uploads"

MAX_FILE_SIZE = 10 * 1024 * 1024

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)