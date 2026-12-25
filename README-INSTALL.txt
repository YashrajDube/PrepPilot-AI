PREPPILOT AI — MOCK INTERVIEW MODULE

Included: 5 modes (Technical, HR, Resume-Based, Company-Specific, Full Mock), setup fields, voice + text fallback, question flow, report/history prototype, 35 curated seed questions, module-scoped CSS, service API contract, SQL schema and research source notes.

INSTALL:
1. Extract ZIP.
2. Copy frontend/src/pages/mock-interview into your frontend/src/pages/.
3. Copy frontend/src/services/mockInterviewService.js into frontend/src/services/.
4. In App.jsx add:
   import MockInterviewDashboard from "./pages/mock-interview/MockInterviewDashboard";
5. Add inside your existing authenticated route tree:
   <Route path="/mock-interview/*" element={<MockInterviewDashboard />} />
6. Link your existing sidebar item to /mock-interview.
7. Do not replace App shell, sidebar, header, global CSS or existing DSA/Aptitude files. CSS is scoped to .mi-* and uses existing .card, .page-title and .eyebrow patterns.

RUN: npm run dev. Test text input first, then allow microphone permission in a supported browser.

LIMITATIONS TO BE CLEAR ABOUT:
- This is a working frontend prototype using a bundled question bank; it is not yet connected to Gemini.
- The displayed prototype score is answered-question completion only, NOT answer-quality evaluation.
- Resume upload and company/JD inputs are setup UI placeholders pending backend upload/parsing and Gemini integration.
- Voice uses browser Web Speech APIs where available; browser support varies. Text fallback is always available. Raw audio is not persisted by this module.
- History is localStorage until connected to authenticated MySQL endpoints.
- Gemini API key must stay in Spring Boot environment variables, never React.
