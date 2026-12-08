
from app.routers import auth, profile, dashboard, settings, speech, history, tts
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="AI Speech Intelligence System",
    description="Multilingual Speech-to-Text and Text-to-Speech API",
    version="1.0.0"
)

# Register API routers
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(dashboard.router)
app.include_router(settings.router)
app.include_router(speech.router)
app.include_router(history.router)
app.include_router(tts.router)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://ai-speech-intelligence-system.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "Welcome to AI Speech Intelligence System",
        "status": "Running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "AI Speech Intelligence System",
        "backend": "FastAPI"
    }
