
import edge_tts


async def generate_speech(text: str, voice: str, output_path: str):
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice
    )

    await communicate.save(output_path)

    return output_path
