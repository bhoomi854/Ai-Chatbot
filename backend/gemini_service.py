
from google import genai
from google.genai import types

from config import GEMINI_API_KEY, GEMINI_MODEL


client = genai.Client(api_key=GEMINI_API_KEY)


def generate_answer(question: str) -> str:

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=question,
        config=types.GenerateContentConfig(
            system_instruction=(
                "You are a helpful AI assistant. "
                "Provide clear and accurate answers "
                "in simple language."
            ),
            temperature=0.3
        )
    )

    if not response.text or not response.text.strip():
        raise RuntimeError("Gemini returned an empty response.")

    return response.text.strip()
