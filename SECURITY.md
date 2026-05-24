# Security Policy

We are committed to maintaining a secure and reliable platform for personal productivity management.

## Reporting Vulnerabilities

If you identify any security issue, data exposure concern, or software vulnerability, **please do not open a public issue on GitHub.** 

Instead, report it privately by emailing us at **security@prodify.app**. We will acknowledge your report within 24 hours, perform a detailed review, and work on a prompt patch.

## Key Security Measures

Our dashboard architecture implements a strict, multi-layered threat model:

1. **Row Level Security (RLS)**: Enforced database-level isolation on all seven PostgreSQL tables. Users cannot read, write, update, or delete records belonging to any other authenticated user ID.
2. **Server-Side API Keys Protection**: All connections to external services—such as the Google Gemini API or private admin Supabase clients—are managed purely server-side. Private access keys never reach client-side bundles.
3. **Input Sanitization & Prompt Injection Prevention**: All user-submitted tasks and journal entries are parsed and sanitized prior to parsing or delivering prompt structures to Gemini to block prompt injection attacks.
4. **Per-User AI Quota Rate Limiting**: The server enforces a daily rate limit of **20 AI calls per user**, tracked atomically inside `profiles` to ensure fair usage and prevent API billing abuse.
5. **Auditing Trails**: A dedicated database-level audit log tracks critical actions (such as account deletions and data archive exports) to maintain compliance and detect anomalies.
