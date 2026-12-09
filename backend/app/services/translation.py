
import os
from google import genai


LANGUAGE_MAP = {
    "en": "English",
    "te": "Telugu",
    "hi": "Hindi",
    "ta": "Tamil",
    "kn": "Kannada",
    "ml": "Malayalam"
}


def translate_text(
    text: str,
    source_language: str,
    target_language: str
):
    if not text or not text.strip():
        raise ValueError("Text cannot be empty")

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("GEMINI_API_KEY is not configured")

    source = LANGUAGE_MAP.get(
        source_language,
        source_language
    )

    target = LANGUAGE_MAP.get(
        target_language,
        target_language
    )

    if source_language == target_language:
        translated_text = text.strip()
    else:
        client = genai.Client(api_key=api_key)

        try:
            prompt = f"""
You are a professional multilingual translator.

Translate the following text from {source} to {target}.

Instructions:
- Preserve the original meaning.
- Use natural and grammatically correct {target}.
- Do not summarize or explain.
- Do not add extra information.
- Return only the translated text.

Text:
{text}
"""

            response = client.models.generate_content(
                model=os.getenv(
                    "GEMINI_MODEL",
                    "gemini-3.8-flash"
                ),
                contents=prompt
            )

            translated_text = (response.text or "").strip()

            if not translated_text:
                raise ValueError(
                    "Gemini returned an empty translation"
                )

        finally:
            client.close()

    return {
        "original_text": text,
        "translated_text": translated_text,
        "source_language": source,
        "target_language": target
    }
