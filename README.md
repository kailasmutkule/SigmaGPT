# SigmaGPT

SigmaGPT is a MERN-style AI chat application using React, Express, MongoDB Atlas and Google Gemini.

## Features

- Gemini AI chat
- Login and signup with email/password
- JWT authentication
- Personal MongoDB chat history for logged-in users
- Guest mode with temporary session history
- New chat, chat switching and chat deletion
- Responsive animated sidebar
- Sidebar open/close with the main chat area resizing correctly
- Account menu with working logout/login actions
- Markdown/code rendering
- `By Kailas Mutkule` branding

## 0-cost local setup

### 1. Backend

```powershell
cd Backend
npm install
```

Create `Backend/.env` using `.env.example`:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-3-flash-preview
PORT=8080
JWT_SECRET=your_long_random_secret
```

Start it:

```powershell
npm run dev
```

Expected:

```text
server running on 8080
Connected with Database!
```

### 2. Frontend

Open a second terminal:

```powershell
cd Frontend
npm install
npm run dev
```

Open the local URL shown by Vite, normally `http://localhost:5173`.

## Authentication behavior

### Logged-in user

Chat messages are stored in MongoDB under that user's account. The user can see, switch and delete their own history.

### Guest user

Guest chat calls Gemini but does not save the conversation to MongoDB. Guest history is kept in `sessionStorage` for the current browser session and disappears when the session is cleared.

## Important

Do not commit `Backend/.env`. It contains your MongoDB credentials and Gemini API key. Use `.env.example` as the template.
