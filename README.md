# AI Speech Intelligence System

**A Full-Stack Multilingual Speech Processing and Translation Application**

The AI Speech Intelligence System is a web-based application that integrates speech recognition, language translation, and speech synthesis into a single platform. It enables users to convert spoken audio into text, translate text between supported languages, and generate audio from written text.

The application provides a centralized interface for managing speech conversions, viewing previous activities, and accessing personalized user features.

## Live Application

**Frontend:** https://ai-speech-intelligence-system.vercel.app/

**Backend API:** https://ai-speech-backend.onrender.com/

**API Documentation:** https://ai-speech-backend.onrender.com/docs

## Key Features

### 1. Speech-to-Text (STT)
- Upload audio files for speech recognition.
- Convert spoken content into text.
- Support for multiple languages.
- Display recognized text and detected language.

### 2. Text-to-Speech (TTS)
- Convert written text into speech.
- Select supported languages and voices.
- Generate downloadable audio files.
- Play generated audio directly in the application.

### 3. Multilingual Translation
- Translate text between supported languages.
- Integrate Gemini API for translation processing.
- Display translated text alongside the original content.

### 4. User Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing for secure credential storage.
- User-specific application access.

### 5. Conversion History
- Maintain records of previous conversions.
- View Speech-to-Text, Text-to-Speech, and translation activities.
- Access conversion details.
- Search and filter history records.
- Delete selected history entries.

### 6. User Profile and Settings
- View and update profile information.
- Set preferred language.
- Manage application preferences.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Tailwind CSS, Vite |
| Backend | Python, FastAPI |
| Database | MySQL, TiDB Cloud |
| ORM | SQLAlchemy |
| Authentication | JWT, OAuth2, Password Hashing |
| Speech Recognition | Google Speech Recognition, Sarvam AI, Groq Whisper |
| Translation | Gemini API |
| Speech Synthesis | Edge TTS |
| API Communication | REST APIs, Axios |
| Testing | Swagger UI, Postman |
| Version Control | Git, GitHub |
| Deployment | Vercel, Render |

## System Architecture

The application follows a client-server architecture.

1. **Frontend:** React.js provides the user interface and communicates with the backend through REST APIs.
2. **Backend:** FastAPI manages authentication, speech processing requests, translation operations, and application logic.
3. **AI Services:** External AI and speech services handle speech recognition, translation, and text-to-speech generation.
4. **Database:** MySQL stores user details, profile information, conversion history, and generated-file metadata.
5. **Deployment:** The frontend is hosted on Vercel, while the backend API is deployed on Render.

## Database Design

The application uses the following database tables:

- `users` – Stores user account information.
- `user_profiles` – Stores profile details and preferences.
- `conversion_history` – Maintains records of speech and translation activities.
- `generated_files` – Stores metadata and file references for generated audio.

## Project Structure

```text
AI_Speech_Intelligence_System/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.12
- Node.js and npm
- MySQL-compatible database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/gayathrigollapalli613-ops/AI_Speech_Intelligence_System.git

cd AI_Speech_Intelligence_System
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\activate
```

Install the required packages:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in a `.env` file, including database connection details, authentication settings, and API credentials.

Start the backend server:

```bash
uvicorn app.main:app --reload
```

Backend documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open a separate terminal:

```bash
cd frontend

npm install

npm run dev
```

Configure the frontend API URL to point to your running backend.

## Application Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | TiDB Cloud |

## Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack web application development.
- Building and integrating RESTful APIs using FastAPI.
- Developing responsive user interfaces using React.js.
- Database design and integration using SQLAlchemy.
- Implementing JWT-based authentication.
- Integrating external AI and speech-processing APIs.
- Managing application deployment and version control.

## Future Improvements

- Improve speech recognition accuracy across languages.
- Expand language and voice support.
- Introduce persistent cloud storage for generated audio.
- Enhance application performance and user experience.

## Developer

**Gayathri Gollapalli**

B.Tech – Computer Science and Engineering (Artificial Intelligence and Machine Learning)

[GitHub](https://github.com/gayathrigollapalli613-ops) | [LinkedIn](https://www.linkedin.com/in/gayathrigollapalli/)

---

*Developed as a full-stack project to explore the integration of AI-powered speech technologies with modern web application development.*
