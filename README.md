# AI Assistant Frontend

A modern, responsive React + Vite frontend for the **Enterprise AI Assistant Platform**, providing JWT-authenticated workspace access, a multi-stage RAG chat interface, incremental knowledge base document management, and an interactive document/policy handbook viewer.

## Features

- **JWT Authentication & Session Management**: Sign in and account registration (`LoginForm`, `SignupForm`, `PasswordStrengthMeter`, `ForgotPasswordModal`) backed by automatic access/refresh token handling in [api.js](src/services/api.js).
- **Grounded RAG Chat Assistant**: Floating, resizable chat widget (`minimize`, `maximize`, `close`) with Markdown rendering, multi-stage thinking indicator, copy-to-clipboard, and clickable document citation chips.
- **Knowledge Base Document Upload**: Drag-and-drop and file-picker uploads for `.pdf`, `.docx`, `.txt`, and `.md` files with progress tracking, incremental chunk breakdown (`Added`, `Re-embedded`, `Skipped`, `Deleted`), search filtering, and document deletion.
- **Interactive Handbook & Document Viewer**: Structured section/topic navigation, keyword search with match counts and highlighting, embedded OCR block rendering, zoomable image lightbox, and raw PDF viewer for the default policy handbook.
- **Dark & Light Theme**: Persistent system/user theme switching (`dark` / `light`) synced via `useTheme` and `localStorage`, including browser autofill style normalization.

## Tech Stack

- **Framework**: React 19 + Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **HTTP Client**: Axios
- **Icons & Markdown**: `lucide-react`, `react-markdown`

## Project Structure

```text
frontend/
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── vite.config.js
└── src/
    ├── App.jsx                          # Root auth gate, theme sync, and unauthorized listener
    ├── index.css                        # Tailwind entry & theme/autofill styles
    ├── main.jsx                         # React DOM root entry point
    ├── components/
    │   ├── auth/
    │   │   ├── AuthShowcasePanel.jsx    # Left showcase panel & trust metrics
    │   │   ├── ForgotPasswordModal.jsx  # Password reset request modal
    │   │   ├── LoginForm.jsx            # Sign-in form
    │   │   ├── PasswordStrengthMeter.jsx# Password validation checklist & strength bar
    │   │   └── SignupForm.jsx           # Account creation form
    │   ├── chatbot/
    │   │   ├── ChatBot.jsx              # Chat launcher, window state, and modal coordinator
    │   │   ├── ChatHeader.jsx           # Window header (handbook shortcut, minimize/maximize/close)
    │   │   ├── ChatInput.jsx            # Auto-resizing prompt input & upload trigger
    │   │   ├── ChatMessage.jsx          # Message bubble, Markdown rendering, and citation chips
    │   │   ├── ChatMessages.jsx         # Thread container & FAQ welcome prompts
    │   │   ├── DocumentUploadModal.jsx  # Knowledge base upload & document registry modal
    │   │   ├── ImageWithLightbox.jsx    # Diagram/image viewer with zoom lightbox
    │   │   ├── PolicyHandbookModal.jsx  # Interactive document reader & PDF viewer modal
    │   │   └── ThinkingIndicator.jsx    # Multi-stage assistant loading indicator
    │   └── common/
    │       └── CapabilityIcon.jsx       # Shared icon mapper for platform capabilities
    ├── constants/
    │   ├── capabilities.js              # Shared enterprise capability card definitions
    │   └── config.js                    # API URLs, storage keys, event names & doc defaults
    ├── hooks/
    │   ├── useEscapeKey.js              # Reusable Escape key listener hook
    │   └── useTheme.js                  # Light/dark theme state and DOM/storage sync
    ├── pages/
    │   ├── AuthPage.jsx                 # Authentication page layout
    │   └── Dashboard.jsx                # Authenticated enterprise workspace dashboard
    ├── services/
    │   ├── api.js                       # Axios instance with JWT & refresh-token interceptors
    │   ├── authService.js               # Authentication API calls & session helpers
    │   └── chatService.js               # Chat, policy pages, and document API calls
    └── utils/
        ├── citationUtils.js             # Citation extraction, topic scoring & text cleanup
        ├── documentParser.js            # Document block parser & default policy check
        └── formatters.js                # Date/time formatting & file/status badge helpers
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` if you need to override the backend API URL (defaults to `http://localhost:8001/api/v1`):

```bash
VITE_API_BASE_URL=http://localhost:8001/api/v1
```

During local development, [vite.config.js](vite.config.js) also proxies `/api` requests to `http://localhost:8001` on port `5173`.

### Development

```bash
npm run dev
```

### Production Build & Preview

```bash
npm run build
npm run preview
```
