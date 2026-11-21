# Security Policy

This document describes the security controls and deployment requirements for the **Exam Question Predictor** project. It is based on the implementation and configuration files in the reviewed repository archive. It is not a guarantee that the application is secure in every deployment environment.

## Supported versions

The project is currently maintained as a prototype. No formal version-support or security-patch schedule is defined yet. For the latest code, use the default branch of the repository.

## Reporting a vulnerability

Please do not publish exploitable vulnerability details in a public issue.

1. If GitHub private vulnerability reporting is enabled for this repository, use **Security → Advisories → Report a vulnerability**.
2. Otherwise, contact the repository maintainer privately through a verified contact channel listed on the repository owner’s GitHub profile.
3. Include the affected component/file, impact, reproduction steps, and (if possible) a minimal proof of concept. Do not include real student records, API keys, Firebase tokens, private papers, or other sensitive data.

A response or remediation timeline has not been formally established. The maintainer should acknowledge reports, assess severity, and coordinate disclosure before publishing technical exploit details.

## Security architecture

### Gemini API credentials

- The Gemini API key is read from the server-side `GEMINI_API_KEY` environment variable and is used by the server-side `POST /api/analyze` route.
- Do not expose the key in React code, browser storage, source maps, client-side requests, screenshots, or public issue reports.
- Do not name a client-exposed variable `VITE_GEMINI_API_KEY` or otherwise place the secret in a Vite-exposed variable.
- If a key is accidentally committed or exposed, revoke/rotate it in the provider console and review usage for unexpected activity.

### Authentication and authorization

- `POST /api/analyze` requires an `Authorization: Bearer <Firebase ID Token>` header.
- The server verifies the Firebase ID token using Firebase Admin before accepting the analysis request.
- The implementation rejects unverified email/password sessions with `403`.
- Firestore rules are included for owner-restricted user records and history records. They are intended to prevent users from reading or changing another user's records and to prevent role self-escalation.
- Authentication at the analysis endpoint does not, by itself, prove that every client-side feature or every Firestore access path is correctly authorized. Test the deployed rules and all data operations against the actual Firebase project.

### Request validation and resource limits

The analysis API validates an allowlist of request fields, field types, analysis-focus values, and maximum lengths before constructing a Gemini prompt. The reviewed implementation sets these limits:

| Input | Maximum |
|---|---:|
| `subject` | 120 characters |
| `board` | 120 characters |
| `academicYear` | 40 characters |
| `fieldOfStudy` | 120 characters |
| `questionPapers` | 15,000 characters |
| Combined validated text | 16,000 characters |
| Express JSON request body | 100 KB |

These limits reduce accidental or abusive oversized requests; they do not replace infrastructure-level request, timeout, concurrency, or spending limits.

### Prompt and model-output handling

- Exam metadata and question-paper text are treated as untrusted user-supplied content and placed in delimited input blocks separate from the system instruction.
- Delimiter collisions and control characters are handled by the prompt-building code.
- The Gemini request uses a response schema, and returned data is parsed and validated at runtime before being passed to the client.
- Prompt framing is a defence-in-depth measure only. It cannot guarantee that a generative model will ignore malicious instructions embedded in uploaded documents.
- Never use model output as executable code, SQL, shell commands, HTML, or authorization decisions. Continue to validate and safely render all model-generated content.

### CORS and security headers

- Configure `ALLOWED_ORIGINS` with the exact trusted production origins, separated by commas.
- `APP_URL` can add the primary application URL to the allowed-origin list.
- The implementation does not intentionally permit wildcard `*` origins with credentials. When no explicit allowlist is configured, it uses same-origin matching and a localhost development allowance.
- Security response headers are configured by the Express application. Review them against the hosting platform, reverse proxy, and any required embedding or content-security policy before deployment.
- Do not assume development CORS defaults are suitable for production.

### Rate limiting

The API supports per-user and per-IP rate limiting using an in-memory store or Upstash Redis REST storage.

For a single local process, in-memory limiting can provide a basic safeguard. It is not shared between processes or server replicas and resets when the process restarts. For multi-instance production deployments, configure both:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Set `REQUIRE_DISTRIBUTED_RATE_LIMIT=true` when the deployment must fail closed if distributed rate limiting is unavailable or not configured. Confirm this behavior in the deployed environment before relying on it.

## Environment variables

Set secrets through the hosting provider's secret manager or runtime environment. Never commit real values.

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Server-side Gemini API credential for `POST /api/analyze`. |
| `PORT` | No | Express listening port; defaults to `3000`. |
| `FIREBASE_PROJECT_ID` | No | Overrides the project ID used for server-side Firebase ID-token verification. |
| `ALLOWED_ORIGINS` | Recommended in production | Comma-separated list of trusted origins. |
| `APP_URL` | No | Primary application URL added to the CORS allowlist. |
| `UPSTASH_REDIS_REST_URL` | For distributed limiting | Upstash Redis REST endpoint. |
| `UPSTASH_REDIS_REST_TOKEN` | For distributed limiting | Upstash Redis REST token. Treat as a secret. |
| `REQUIRE_DISTRIBUTED_RATE_LIMIT` | No | Set to `true` to require the distributed rate-limit store. |
| `GEMINI_MODEL` | No | Gemini model identifier; reviewed code defaults to `gemini-4-hydrogen`. Set an explicitly supported model for your Google AI project. |

The archive's `.env.example` contains placeholders for `GEMINI_API_KEY`, `PORT`, `ALLOWED_ORIGINS`, and `APP_URL`. The other variables are read by the implementation/configuration described in the source and can be added to the deployment environment as needed.

## Firebase configuration

The frontend imports a Firebase app configuration file named `firebase-applet-config.json`. The reviewed ZIP did not contain that file. Supply the correct project-specific client configuration as part of your local/deployment setup so a clean checkout can initialize Firebase.

Firebase client configuration is not equivalent to a Firebase Admin service-account private key. Keep Admin credentials and private keys exclusively on the server or in the hosting provider's secret manager. Never commit service-account JSON files.

Review `firestore.rules` whenever the data model or client queries/writes change. Test the rules using the Firebase Emulator Suite or another controlled test project before deployment. Do not deploy permissive test rules to production.

## Data privacy and uploaded papers

Users may submit text extracted from previous examination papers. Treat this content as potentially copyrighted and potentially sensitive.

- Do not log submitted paper text, Firebase ID tokens, API keys, or unnecessary user identifiers.
- Explain to users what content is sent to the Gemini service and under what provider terms it is processed.
- Establish a retention and deletion policy before storing uploaded papers or generated analysis on a server.
- Confirm that users have permission to upload and process the papers they submit.
- The reviewed repository includes local-storage utilities and Firestore rules, but the presence of those components should not be interpreted as proof that all papers and history are synchronised to Firestore or that all uploaded files are stored securely.

## Deployment checklist

Before making the application publicly available:

- [ ] Store `GEMINI_API_KEY` in the server's secret manager; rotate any exposed key.
- [ ] Supply Firebase client configuration without committing private credentials.
- [ ] Configure Firebase Admin credentials securely on the server.
- [ ] Configure exact production values for `ALLOWED_ORIGINS` and `APP_URL`.
- [ ] Configure Upstash Redis for multi-instance deployments and decide whether to require distributed rate limiting.
- [ ] Verify reverse-proxy settings, including Express `trust proxy`, against the actual hosting topology.
- [ ] Test authentication, authorization, and Firestore rules using the intended Firebase project.
- [ ] Set provider-side Gemini quotas, budget alerts, and operational monitoring.
- [ ] Confirm request-size, timeout, concurrency, and abuse protections at the application and hosting layers.
- [ ] Review logging to ensure secrets, tokens, paper contents, and unnecessary personal data are not recorded.
- [ ] Define privacy, retention, deletion, and incident-response procedures.
- [ ] Run the project's type-check, tests, Firestore-rule lint, and production build before release.

## Scope and limitations

This policy documents controls visible in the reviewed source archive. It does not constitute a penetration test, formal security audit, legal opinion, or guarantee against vulnerabilities in dependencies, Firebase configuration, Google Gemini, hosting infrastructure, or deployment practices. Security depends on keeping dependencies updated and configuring all external services correctly.

If you discover a security weakness, please report it privately using the process above so it can be assessed before public disclosure.
