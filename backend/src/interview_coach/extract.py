"""Get plain text out of an uploaded file (job ad or CV)."""

import io

from pypdf import PdfReader
from pypdf.errors import PyPdfError

MAX_BYTES = 2 * 1024 * 1024  # 2 MB
MAX_CHARS = 15_000
CUT_NOTE = "\n[Text cut: the file was too long]"


def _pdf_text(data: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(data))
        texts = []
        total = 0
        for page in reader.pages:
            text = page.extract_text() or ""
            texts.append(text)
            total += len(text)
            if total > MAX_CHARS:  # enough, do not read the other pages
                break
        return "\n".join(texts)
    except (PyPdfError, ValueError, KeyError, TypeError) as e:  # broken or unusual PDFs
        raise ValueError("Could not read the PDF.") from e


def extract_text(filename: str, data: bytes) -> str:
    """Return the text of a .pdf, .txt or .md file. Raises ValueError with a user message."""
    if len(data) > MAX_BYTES:
        raise ValueError("File too big (max 2 MB).")

    name = filename.lower()
    if name.endswith(".pdf"):
        text = _pdf_text(data)
    elif name.endswith((".txt", ".md")):
        text = data.decode("utf-8", errors="replace")
    else:
        raise ValueError("Only .pdf, .txt and .md files are allowed.")

    text = text.strip()
    if not text:
        raise ValueError("No text found. Is it a scanned PDF?")
    if len(text) > MAX_CHARS:
        text = text[: MAX_CHARS - len(CUT_NOTE)] + CUT_NOTE
    return text
