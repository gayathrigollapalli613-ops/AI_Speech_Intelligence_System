
from deep_translator import MyMemoryTranslator
import textwrap


LANGUAGE_MAP = {
    "en": "english",
    "te": "telugu",
    "hi": "hindi",
    "ta": "tamil india",
    "kn": "kannada",
    "ml": "malayalam"
}


def translate_text(
    text: str,
    source_language: str,
    target_language: str
):
    if not text.strip():
        raise ValueError("Text cannot be empty")

    source = LANGUAGE_MAP.get(
        source_language,
        source_language
    )

    target = LANGUAGE_MAP.get(
        target_language,
        target_language
    )

    # Split long text into smaller chunks
    chunks = textwrap.wrap(
        text,
        width=450,
        break_long_words=False,
        break_on_hyphens=False
    )

    translated_chunks = []

    translator = MyMemoryTranslator(
        source=source,
        target=target
    )

    for chunk in chunks:
        translated_part = translator.translate(chunk)
        translated_chunks.append(translated_part)

    translated_text = " ".join(translated_chunks)

    return {
        "original_text": text,
        "translated_text": translated_text,
        "source_language": source,
        "target_language": target
    }
