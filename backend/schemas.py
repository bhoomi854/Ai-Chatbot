
from pydantic import BaseModel, Field, ConfigDict


class ChatRequest(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    question: str = Field(
        ...,
        min_length=1,
        max_length=2000
    )


class ChatResponse(BaseModel):

    question: str
    answer: str
    model: str

class PDFUploadResponse(BaseModel):

    document_id: str
    filename: str
    stored_filename: str
    size_bytes: int
    message: str


class PDFPageResponse(BaseModel):

    page_number: int
    text: str
    characters: int


class PDFExtractResponse(BaseModel):

    document_id: str
    total_pages: int
    total_characters: int
    total_words: int
    text: str
    pages: list[PDFPageResponse]
    message: str
