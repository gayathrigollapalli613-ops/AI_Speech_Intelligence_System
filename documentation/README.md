# AI Speech Intelligence System

## 1. About the Project

I developed this project to make speech conversion and communication between different languages easier.

The AI Speech Intelligence System is a web-based application where users can convert speech into text, translate text into different languages, and convert written text into speech.

While developing this project, I worked on both frontend and backend and connected them through APIs. I also implemented user login, registration, and conversion history so that each user can access their own activities.

## 2. Main Objectives

The main purpose of this project is to:

- Convert audio files into text.
- Translate text from one language to another.
- Convert written text into audio.
- Support multiple languages.
- Save previous conversion activities.
- Provide separate accounts for different users.
- Make the application simple and easy to use.

## 3. Technologies I Used

During the development of this project, I used the following technologies.

**Frontend**
- React.js
- JavaScript
- Tailwind CSS
- Axios
- React Router DOM
- Lucide React

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Faster-Whisper
- Edge TTS
- Argos Translate
- Pydub
- FFmpeg

**Database**
- MySQL

**Other Tools**
- Visual Studio Code
- Postman
- Swagger UI
- Git and GitHub

## 4. Project Modules

### 4.1 Login and Registration

I implemented user registration and login to provide separate accounts for users. Passwords are securely stored, and JWT authentication is used to protect the application.

### 4.2 Speech-to-Text

In this module, users can upload an audio file and convert the spoken content into text. I used the Faster-Whisper model for speech recognition.

### 4.3 Text Translation

This module allows users to translate text into different supported languages. I integrated Argos Translate to perform translations.

### 4.4 Text-to-Speech

Users can enter text, select a language and voice, and generate an audio file. I used Edge TTS for generating speech.

Generated audio can also be played and downloaded.

### 4.5 Conversion History

I added a history section to save users' previous activities.

Users can:
- View their previous conversions.
- Search and filter records.
- View conversion details.
- Play and download generated audio.
- Delete unwanted records.

### 4.6 My Profile

Users can view their profile information and preferred language.

### 4.7 Settings

Users can update their language preferences and save the changes.

## 5. Languages Supported

Currently, the application supports:

- English
- Telugu
- Hindi
- Tamil
- Kannada

## 6. Database Details

I used MySQL to store user information, profile details, conversion history, and generated audio file information.

Database name: `ai_speech_intelligence`

The main tables are:

- `users` â€“ Stores registered user details.
- `user_profiles` â€“ Stores user profile and language preferences.
- `conversion_history` â€“ Stores previous conversion activities.
- `generated_files` â€“ Stores information about generated audio files.

## 7. How the Application Works

The application has a React.js frontend and a FastAPI backend.

When a user performs an action, the frontend sends a request to the backend using APIs. The backend processes the request and communicates with the MySQL database whenever required.

For speech recognition, I used Faster-Whisper. For translation, I used Argos Translate, and for speech generation, I used Edge TTS.

The processed result is then sent back to the frontend and displayed to the user.

## 8. How to Run the Project

### Backend Setup

Open the project in Visual Studio Code and open a terminal.

Activate the Python virtual environment:

```powershell
venv312\Scripts\activate
```

Start the backend server:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### Frontend Setup

Open another terminal and move into the frontend folder:

```bash
cd frontend
```

Install the required packages:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## 9. Testing

After completing the development, I tested the main features of the application.

The following functionalities are working:

- User registration and login.
- Separate data for different users.
- Speech-to-Text conversion.
- Text translation into supported languages.
- Text-to-Speech generation.
- Audio playback and download.
- History search and filtering.
- History record deletion.
- Profile details display.
- Settings update.
- Logout and login-protected pages.

## 10. Challenges I Faced

During development, I faced some issues with Python package compatibility, audio processing, speech recognition, and translation requests.

I worked on resolving these issues by checking the errors, changing package versions where required, and testing the APIs using Swagger UI.

I also tested the frontend and backend integration to make sure the features were working correctly.

## 11. Future Improvements

In the future, I would like to improve this project by adding:

- More language support.
- Better speech recognition accuracy.
- Real-time speech conversion.
- More voice options.
- Cloud storage for audio files.
- Mobile application support.

## 12. Conclusion

Through this project, I got practical experience in developing a full-stack web application using Python, React.js, FastAPI, and MySQL.

I learned how to connect frontend and backend through APIs, work with AI-based speech technologies, manage user authentication, and store user activities in a database.

This project helped me understand how different technologies can be combined to build a useful real-world application.

---

**Project Name:** AI Speech Intelligence System
**Project Domain:** Artificial Intelligence and Machine Learning
**Frontend:** React.js
**Backend:** FastAPI
**Database:** MySQL
