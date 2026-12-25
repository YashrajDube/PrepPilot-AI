# Spring Boot / Gemini integration plan

Suggested authenticated endpoints:
- POST /api/mock-interviews — create a session
- POST /api/mock-interviews/{id}/next-question — generate the next question
- POST /api/mock-interviews/{id}/answers — store transcript and return evaluation/follow-up
- POST /api/mock-interviews/{id}/complete — finalise report
- GET /api/mock-interviews — current user's history
- GET /api/mock-interviews/{id}/report — report for an owned interview

Gemini must be called only by Spring Boot. Keep GEMINI_API_KEY in server environment variables, never VITE_ frontend variables. Resolve user identity from Spring Security; never trust a browser-supplied userId. Validate inputs, rate-limit, set token/time limits, parse structured JSON, and treat resumes/job descriptions as untrusted content.

Suggested evaluation rubric (0–100 each): technical accuracy, relevance, completeness, reasoning, communication clarity. Return evidence-based strengths, gaps, improved answer and follow-up question. Do not claim text analysis measures actual confidence, eye contact or personality.

The included React prototype currently uses a local seed bank and localStorage. Its displayed score is completion percentage only, not Gemini evaluation. Resume upload is a UI placeholder; server-side parsing is not included yet.
