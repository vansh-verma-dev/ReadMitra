# ReadMitra

Scan a document, choose Hindi or English, then read it or listen to it.

ReadMitra is a MERN stack app that reads text from photos of documents (bills, medical reports, notices and more), converts it into simple Hindi or English, and reads it aloud.

## Features

- Register and login with JWT authentication
- Scan with the camera or upload an image
- Text extraction (OCR) for English and Hindi, with automatic language detection
- Translation between English and Hindi in simple words
- Listen to the text with text-to-speech
- Scan history: view, copy and delete saved documents

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Axios
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Other:** Tesseract.js (OCR), Sharp, Multer, Gemini API (translation), Web Speech API

## Project Structure

```
readmitra/
├── frontend/   # React app
└── backend/    # Express API
```

Create `backend/.env`:

```
PORT=9000
MONGO_URI=your_mongodb_url
JWT_SECRET=your_secret
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_key
GEMINI_MODELS=model-one,model-two
```

## API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| POST | `/api/documents/scan` | Image to text |
| POST | `/api/documents/translate` | English / Hindi translation |
| GET | `/api/history` | List saved scans |
| GET | `/api/history/:id` | Get one scan |
| DELETE | `/api/history/:id` | Delete a scan |

All routes except register and login need `Authorization: Bearer <token>`.

## Note

Translations are only for understanding. For medical or legal documents, please confirm with a professional.

## Author

Vansh Verma · [GitHub](https://github.com/vansh-verma-dev)
