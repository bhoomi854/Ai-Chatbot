import os

from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

client = MongoClient(
    os.environ["MONGODB_URI"],
    serverSelectionTimeoutMS=5000
)

db = client[
    os.getenv("MONGODB_DB_NAME", "single_pdf_chatbot")
]

documents_collection = db["documents"]
chunks_collection = db["pdf_chunks"]
chat_history_collection = db["chat_history"]


def check_database_connection():
    return client.admin.command("ping")["ok"] == 1