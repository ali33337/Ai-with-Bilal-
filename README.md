# Bilal AI Studio

A highly polished, production-ready full-stack AI development playground and custom assistant studio. Built on React, TypeScript, Express, and Tailwind CSS (v4), and powered by the modern `@google/genai` TypeScript SDK.

## Key Features

- **Curated Multi-Expert AI Agents**: Chat with pre-configured assistants designed for specific domains (e.g. Lead Architect, Copywriting Master, UI/UX Critique, Brand Strategist).
- **Custom Agent Builder**: Design your own AI specialists by defining names, specialty roles, detailed system instruction overrides, and default temperature settings.
- **Advanced Playground Controls**: Live sliders to tune model `temperature` and `topP` parameters. Toggle between the balanced `gemini-3.5-flash` or the deep-reasoning `gemini-3.1-pro-preview` models.
- **Inspect Live API Payload**: View the exact reconstructed JSON request body sent to Google Gemini in real-time, helping developers learn prompt engineering.
- **Multi-SDK Code Exporter**: Instantly copy production-ready code snippets to replicate your active playground settings using standard **Node.js SDK**, **Python SDK**, or raw **cURL** requests.
- **Secure Architecture**: Implements a full-stack proxy design patterns. Sensitive API keys remain strictly hidden in the Express backend, protecting them from browser environments.
- **Local Persistence & Responsive Design**: Past session histories and custom-created agents are synced to `localStorage`. Beautiful glassmorphic UI styled for both mobile and desktop screens.

---

## Technical Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS (v4), Framer Motion (`motion/react`), Lucide Icons.
- **Backend**: Node.js, Express, tsx.
- **AI SDK**: `@google/genai` (V2 SDK).

---

## Local Setup Instructions

Follow these quick steps to run the studio on your local machine:

### 1. Clone & Extract
Unpack the repository in your working directory.

### 2. Install Dependencies
Run the package installation tool:
```bash
npm install
```

### 3. Configure API Secrets
Create a `.env` file in the root directory:
```env
GEMINI_API_KEY="YOUR_ACTUAL_GOOGLE_GEMINI_API_KEY"
PORT=3000
```
> **Security Note**: Never commit your `.env` file or actual secrets to any repository.

### 4. Run Development Server
Boot up both the Express server and Vite in unified dev mode:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Build & Production Deployment

### Regular Build
To compile the client-side single page app and bundle the backend Express server into a standalone executable file:
```bash
npm run build
```
This produces:
- Built static assets in `/dist`
- Compiled CommonJS server in `/dist/server.cjs`

### Standard Container Start
```bash
npm start
```

### Deployment Options

#### Option A: Serverless Hosting (Vercel / Render / Cloud Run)
Because this application contains a custom Express backend proxy (`server.ts`), it is recommended to deploy it as a full-stack container or Node.js service:
- **Cloud Run (Recommended)**: Builds automatically from the source. Environment variables like `GEMINI_API_KEY` can be mapped directly.
- **Vercel**: Can be deployed by rewriting the `/api/*` endpoints to Vercel Serverless Functions (located in an `/api` folder in the root).

#### Option B: Client-Only Hosting (GitHub Pages)
If you wish to host *only* the static frontend of Bilal AI Studio on static hosts (like GitHub Pages):
1. **API Redirection**: Update the `fetch('/api/chat')` references inside `src/App.tsx` to call your own deployed serverless endpoint.
2. **Key Security**: Ensure any exposed endpoint proxies your secrets safely. Never hardcode API keys in public frontend files.
