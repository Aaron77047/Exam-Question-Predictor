# Exam Question Predictor

An AI-assisted web application for analysing historical university examination papers and generating evidence-informed study predictions. Students provide exam metadata and past-paper content; the application identifies recurring topics, year-wise patterns, question styles, difficulty signals, syllabus coverage, and suggested practice questions.

> **Important:** Predictions are estimates based on the papers supplied and the model's analysis. They are not guarantees of what will appear in an examination. A displayed probability should not be interpreted as a statistically calibrated real-world probability unless it has been validated against held-out examination papers.

## Features

### Examination analysis
- Accepts subject, board/university, academic year, field of study, and analysis-focus metadata.
- Accepts question-paper content in PDF, DOCX, TXT, and Markdown formats through the document upload workflow.
- Sends extracted paper text to a server-side Gemini analysis endpoint.
- Produces a structured analysis containing:
  - Executive summary
  - Key topics and yearly frequency
  - Increasing, stable, or decreasing topic trends
  - Predicted questions, confidence labels, probability scores, reasons, and practice questions
  - Difficulty history and overall difficulty trend
  - Question-pattern analysis
  - Syllabus-coverage estimates
  - A study plan
  - An estimated exam blueprint

### Application workspace
- Analyze, Papers, and History views
- User authentication using Firebase Authentication / Google sign-in
- Theme selection with light/dark mode and system-preference detection
- Local persistence utilities for papers and analysis history
- Community-paper selection interface
- Result visualisations using Recharts
- PDF export support using jsPDF and html2canvas
- Lazy-loaded secondary views and error-boundary handling

### Server-side safeguards
- Gemini API key is read from server environment variables, not from the browser bundle.
- Firebase ID tokens are verified by the server before analysis.
- Request fields are allow-listed and bounded by length.
- Gemini output is parsed and validated against application data constraints.
- CORS is restricted to configured or same-origin hosts.
- Per-user and per-IP rate limiting supports in-memory and Upstash Redis stores.
- Security headers and generic client-facing error messages are configured.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build tooling | Vite 6 |
| Styling | Tailwind CSS 4, `@tailwindcss/vite` |
| Icons and animation | Lucide React, Framer Motion |
| Charts | Recharts |
| AI integration | Google Gemini via `@google/genai` |
| Backend | Node.js, Express 5, TypeScript (`tsx`) |
| Authentication | Firebase Authentication, Firebase Admin token verification |
| Database / cloud services | Firebase Firestore integration and security rules |
| Document processing | PDF.js, Mammoth |
| Export | jsPDF, html2canvas |
| Validation and tests | Custom runtime validation, Vitest, TypeScript |

## Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                        React client                          │
│                                                             │
│  Header / Pages / Forms / Results / Charts / Modals          │
│            │                 │                 │              │
│       Firebase Auth      File parsing     Local storage      │
│            │                 │                 │              │
│            └──────────────┬──┴─────────────────┘              │
│                           │                                   │
│                POST /api/analyze                              │
│                Bearer Firebase ID token                       │
└───────────────────────────┼───────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     Express server                           │
│                                                             │
│  CORS / security headers / JSON size limit                   │
│              │                                               │
│       Firebase token verification                            │
│              │                                               │
│       Per-user + per-IP rate limiting                         │
│              │                                               │
│       Request allow-list and validation                       │
│              │                                               │
│       Prompt construction with untrusted-data fences          │
│              │                                               │
│       Gemini generation with response schema                  │
│              │                                               │
│       JSON extraction + runtime result validation             │
└───────────────────────────┼───────────────────────────────────┘
                            │
                            ▼
                     Google Gemini API
```

## Repository layout

```text
.
├── server.ts                     # Express entry point; Vite dev middleware / production static hosting
├── server/
│   ├── app.ts                    # API route, Gemini orchestration, CORS and security headers
│   ├── auth.ts                   # Firebase ID-token verification middleware
│   ├── rateLimit.ts              # Memory and Upstash Redis rate-limit stores
│   └── validation.ts             # Strict /api/analyze request validation
├── src/
│   ├── App.tsx                   # Main application composition and view switching
│   ├── index.tsx                 # React entry point
│   ├── index.css                 # Tailwind v4 entry and global styles
│   ├── components/               # UI, forms, results, charts, modals and layout
│   ├── contexts/                 # Application, auth, papers, theme and view contexts
│   ├── hooks/                    # Reusable application hooks
│   ├── pages/                    # Analysis, Papers and History pages
│   ├── prompts/                  # Gemini system instruction and user-content builder
│   ├── services/                 # Client API and community-paper service
│   ├── utils/                    # Parsing, validation, storage, retries and trend utilities
│   ├── types.ts                  # Shared TypeScript domain types
│   └── firebase.ts               # Firebase client initialization
├── tests/                        # Vitest test suites
├── firestore.rules               # Firestore security rules
├── SECURITY.md                   # Security and deployment notes
├── LICENSE                       # MIT License
├── firebase-blueprint.json       # Firebase-related project blueprint
├── .env.example                  # Environment-variable template
└── package.json
```

## Getting started

### Prerequisites
- Node.js compatible with the installed Vite / TypeScript dependencies (Node.js 20 or later is recommended).
- npm (or Bun, if you intentionally use the included `bun.lock`).
- A Google AI Studio / Gemini API key.
- A Firebase project with Authentication configured.
- Firebase Admin credentials or an application-default-credentials setup for server-side token verification.
- A Firebase client configuration file matching the import in `src/firebase.ts`.

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and configure the server environment:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-pro
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000
APP_URL=http://localhost:3000

# Optional: distributed rate limiting
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
REQUIRE_DISTRIBUTED_RATE_LIMIT=false

# Optional: server-side Firebase project override
FIREBASE_PROJECT_ID=your_firebase_project_id
```

The code currently defaults to `gemini-4-hydrogen` when `GEMINI_MODEL` is not set. Set `GEMINI_MODEL` explicitly to a model available to your Google project. The example above is illustrative; confirm current model availability and API support before deployment.

**Never put `GEMINI_API_KEY` in a `VITE_` variable.** Vite-exposed variables are included in client-side bundles. Keep the key server-side only.

Configure the Firebase client settings required by `src/firebase.ts` and the Firebase Admin credentials required by the server. Do not commit private service-account keys. The supplied archive references `firebase-applet-config.json` from `src/firebase.ts`; ensure that this file is supplied through your intended secure project configuration process. It was not present in the reviewed ZIP archive.

### 3. Run locally

```bash
npm run dev
```

The Express server starts on port `3000` by default and mounts Vite middleware in development.

### 4. Run checks

```bash
npm run lint
npm test
npm run lint:rules
npm run build
```

`npm run lint` runs the TypeScript compiler with `--noEmit`; it is a type-check, not a full ESLint source lint. `npm run lint:rules` checks the Firestore rules using the configured ESLint plugin.

### 5. Start production server

Build the frontend and start the Express server in a production environment:

```bash
npm run build
NODE_ENV=production npm start
```

The production server serves the Vite `dist` directory and falls back to `index.html` for client-side routes. Configure a production `ALLOWED_ORIGINS` allowlist and a distributed rate-limit store for multi-instance deployments.

## Analysis API

### `POST /api/analyze`

Authenticated endpoint that accepts exam metadata and extracted question-paper text.

**Headers**

```http
Content-Type: application/json
Authorization: Bearer <Firebase-ID-token>
```

**Request body**

```json
{
  "subject": "Data Structures",
  "board": "Example University",
  "academicYear": "2025-2026",
  "fieldOfStudy": "Computer Engineering",
  "analysisFocus": "Comprehensive",
  "questionPapers": "Extracted text from previous examination papers..."
}
```

Allowed `analysisFocus` values are defined in `src/utils/validateAnalysisResult.ts`:
- `Comprehensive`
- `Topic-wise Analysis`
- `Year-wise Trend Analysis`
- `Subject-specific Deep Dive`
- `Difficulty Pattern Analysis`

The server rejects unknown request keys, invalid field types, empty required values, and inputs exceeding configured character limits. The JSON request body is limited to 100 KB.

**Successful response**

The endpoint returns a validated `AnalysisResult` JSON object. Its principal fields are:

| Field | Description |
|---|---|
| `summary` | Summary of observed patterns |
| `keyTopics` | Topic names, total frequency, trend, and yearly frequency |
| `predictedQuestions` | Candidate questions, topic, confidence, probability, rationale and practice question |
| `difficultyTrend` | Overall estimated difficulty trend |
| `difficultyHistory` | Year-wise difficulty estimates |
| `questionPatterns` | Detected question styles and percentage estimates |
| `syllabusCoverage` | Estimated coverage distribution and high-probability topics |
| `studyPlan` | Day-based study tasks and priority |
| `examBlueprint` | Predicted sections, focus and weightage |

**Typical errors**

| Status | Meaning |
|---|---|
| `400` | Invalid request or malformed JSON |
| `401` | Missing, invalid or expired Firebase ID token |
| `403` | Disallowed origin or unverified email/password account |
| `429` | Rate limit exceeded |
| `503` | AI service or rate-limit infrastructure unavailable |
| `500` | Unexpected server-side failure |

## Data handling

- The browser-side storage utilities validate and cap locally persisted paper and history records and handle storage failures.
- Firebase Authentication is used for user sign-in.
- Firestore security rules are included to restrict user-owned records.
- The analysis endpoint does not accept a user ID from the request body as an ownership authority; it derives identity from the verified Firebase token.
- Community-paper data in `src/services/communityPapersService.ts` is currently a hard-coded mock dataset returned with a simulated delay. It is not a live community repository.
- The project includes Firestore client setup and rules, but the README should not imply that every local paper/history workflow is fully synchronized to Firestore unless that integration is verified in the deployed build.

## Prediction methodology and limitations

The current implementation asks Gemini to infer patterns from the submitted paper text and return structured analysis. It also includes a deterministic utility module for aggregating topic trends and deriving a score from model confidence plus topic frequency/trend.

Important limitations:
1. A model-generated `probability` value is an estimate, not automatically a calibrated statistical probability.
2. The included `calculatePredictionProbability` helper starts from the model's confidence label and adjusts it using topic trend and frequency. This is a heuristic score, not a trained predictive model.
3. Topic labels and yearly frequencies depend on the quality, completeness, and correct year labelling of uploaded papers.
4. The analysis request currently limits extracted paper text to 15,000 characters, so large paper collections may need preprocessing or chunking.
5. The system cannot reliably infer syllabus coverage unless a syllabus or a clearly defined topic universe is provided. The current request schema does not include a dedicated syllabus document.
6. The application should be evaluated on chronologically held-out papers before making claims about prediction accuracy.

For research-grade evaluation, use a time-based split: analyse papers up to year *t*, predict year *t+1*, and compare predictions with the actual paper. Report metrics such as topic-level precision/recall, top-k topic hit rate, question similarity under a documented rubric, and probability calibration (Brier score / reliability diagram).

## Security

See [SECURITY.md](SECURITY.md) for environment variables and implemented controls. Before public deployment:
- Keep all API and service-account secrets out of Git.
- Configure Firebase Authentication providers and authorized domains.
- Review Firestore rules against the exact deployed data model.
- Configure a strict production CORS allowlist.
- Configure Upstash Redis or another shared rate limiter for horizontally scaled instances.
- Add monitoring, log retention policy, abuse alerts, and backup/recovery procedures.
- Review data retention and user-consent requirements for uploaded examination papers.

## Testing

The repository includes Vitest suites for:
- Analysis endpoint authentication, CORS, request validation and rate limiting
- AI JSON extraction and response validation
- Retry behavior
- Local-storage validation and quota/security failure handling

Run:

```bash
npm test
```

This README documents the tests present in the repository; it does not claim that the test suite was executed as part of this code review.

## Roadmap

- [ ] Replace mock community papers with a real, moderated repository and backend data model.
- [ ] Add syllabus upload and syllabus-to-topic mapping.
- [ ] Persist user papers and history with clearly defined Firestore synchronization.
- [ ] Build a repeatable multi-year question extraction and topic-normalisation pipeline.
- [ ] Calculate frequency, recency, marks-weighted and trend features deterministically.
- [ ] Calibrate prediction scores against held-out historical exams.
- [ ] Add source references linking predictions to the past-paper questions that support them.
- [ ] Add PDF/DOCX parsing limits, OCR support for scanned papers, and extraction-quality feedback.
- [ ] Add integration tests for authentication, Gemini failures, deployment routing and Firestore access.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Keep TypeScript types and runtime validation in sync.
4. Add or update tests for behavior changes.
5. Run type-checking, tests, Firestore rule linting and production build.
6. Submit a pull request describing the change and verification performed.

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

**Project status:** Functional prototype with a server-mediated Gemini analysis flow and security-oriented request handling. Production readiness still depends on deployment configuration, Firebase setup, persistence verification, real community-paper storage, and empirical prediction evaluation.
