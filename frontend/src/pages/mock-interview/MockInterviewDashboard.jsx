
import React, { useEffect, useMemo, useRef, useState } from "react";
import bank from "./questionBank.json";
import api from "../../api";
import "./mock-interview.css";

const STORE = "pp_mock_interviews_v1";

const modes = [
  ["Technical", "Java, OOP, DBMS, SQL, OS, CN, DSA and backend."],
  ["HR", "Introduction, motivation, strengths and behavioural questions."],
  ["Resume", "Questions based on projects, skills and experience."],
  ["Company", "Tailored practice using company and job description."],
  ["Full Mock", "A balanced technical, project and HR interview."]
];


const jobRoles = [
  {
    category: "Software Development",
    roles: [
      "Software Engineer",
      "Software Developer",
      "Java Developer",
      "Python Developer",
      "C++ Developer",
      "Full Stack Developer",
      "Frontend Developer",
      "Backend Developer",
      "React Developer",
      "Node.js Developer",
      "Web Developer",
      "Android Developer",
      "iOS Developer"
    ]
  },
  {
    category: "Data and Artificial Intelligence",
    roles: [
      "Data Analyst",
      "Data Scientist",
      "Data Engineer",
      "AI/ML Engineer",
      "Machine Learning Engineer",
      "Business Intelligence Developer"
    ]
  },
  {
    category: "Cloud and Infrastructure",
    roles: [
      "DevOps Engineer",
      "Cloud Engineer",
      "Site Reliability Engineer",
      "Network Engineer",
      "System Administrator"
    ]
  },
  {
    category: "Cybersecurity",
    roles: [
      "Cybersecurity Engineer",
      "Security Analyst",
      "Information Security Engineer"
    ]
  },
  {
    category: "Testing and Database",
    roles: [
      "QA Engineer",
      "Automation Tester",
      "Software Test Engineer",
      "Database Administrator",
      "SQL Developer"
    ]
  },
  {
    category: "Other Graduate Roles",
    roles: [
      "Graduate Engineer Trainee",
      "System Engineer",
      "Business Analyst",
      "Technical Support Engineer",
      "Product Engineer",
      "Associate Software Engineer"
    ]
  }
];

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "[]");
  } catch {
    return [];
  }
};

export default function MockInterviewDashboard() {
  const [screen, S] = useState("home");
  const [mode, M] = useState("Technical");
  const [role, R] = useState("Software Engineer");
  const [level, L] = useState("Fresher");
  const [difficulty, D] = useState("Medium");
  const [count, C] = useState(10);
  const [duration, T] = useState(30);
  const [company, Co] = useState("");
  const [jd, J] = useState("");
  const [voice, V] = useState(true);
  const [history, H] = useState(load);
  const [session, Q] = useState([]);
  const [idx, I] = useState(0);
  const [answer, A] = useState("");
  const [error, E] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [report, P] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const [listening, Li] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");

const recog = useRef(null);
const start = useRef(0);
  const current = session[idx];

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    return () => {
      try {
        recog.current?.stop();
      } catch {}
      window.speechSynthesis?.cancel();
    };
  }, []);

  const stats = useMemo(
    () => ({
      n: history.length,
      avg: history.length
        ? Math.round(
            history.reduce((a, x) => a + x.score, 0) / history.length
          )
        : 0,
      best: history.length
        ? Math.max(...history.map(x => x.score))
        : 0
    }),
    [history]
  );

  function speak(text) {
    if (voice && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(
        new SpeechSynthesisUtterance(text)
      );
    }
  }


async function startInterview() {
  setAiLoading(true);
  E("");

  const prompt = `
You are an expert technical and HR interviewer.

Generate exactly ${count} interview questions.

Interview details:
- Interview mode: ${mode}
- Target role: ${role}
- Experience level: ${level}
- Difficulty: ${difficulty}
- Company: ${company || "General"}
- Job description: ${jd || "Not provided"}

Instructions:
1. Match questions to the selected interview mode.
2. For Full Mock, include a balanced mix of technical, project and HR questions.
3. For Resume mode, focus on projects, skills and experience.
4. For Company mode, consider the company and job description.
5. Questions must be suitable for a ${level} candidate.
6. Include a useful follow-up prompt for every question.
7. Return ONLY a valid JSON array. Do not use Markdown or code fences.

Use exactly this structure:
[
  {
    "mode": "Technical",
    "subject": "Technical",
    "topic": "Java",
    "question": "Your interview question here?",
    "interviewerProbe": "Your follow-up question here?"
  }
]
`;

  try {
    const response = await api.post("/ai/generate", {
      prompt
    });

    let aiText = response.data.reply.trim();

    // Remove optional Markdown code fences
    aiText = aiText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const parsedQuestions = JSON.parse(aiText);

   if (!Array.isArray(evaluation.answers)) {
  throw new Error("Gemini did not return the answer evaluations.");
}

if (evaluation.answers.length !== list.length) {
  throw new Error(
    `Expected ${list.length} evaluations, but received ${evaluation.answers.length}.`
  );
}

if (
  typeof evaluation.overallScore !== "number" ||
  !Number.isFinite(evaluation.overallScore)
) {
  throw new Error("Gemini returned an invalid overall score.");
}

    const generatedQuestions = parsedQuestions
      .slice(0, count)
      .map((q, index) => ({
        id: `ai-${Date.now()}-${index}`,
        mode: q.mode || mode,
        subject: q.subject || "General",
        topic: q.topic || "Interview",
        question: q.question,
        interviewerProbe: q.interviewerProbe || "Can you explain further?"
      }));

    if (generatedQuestions.some(q => !q.question)) {
      throw new Error("Some generated questions are incomplete.");
    }

    Q(generatedQuestions);
    speak(generatedQuestions[0].question);

  } catch (error) {
    console.error("Gemini question generation failed:", error);

    // Use the existing question bank if Gemini is unavailable
    let pool = bank.filter(
      q =>
        mode === "Full Mock" ||
        q.mode === mode ||
        (mode === "Resume" && q.subject === "Project") ||
        (mode === "Company" && q.mode === "Technical")
    );

    if (!pool.length) pool = bank;

    const shuffled = [...pool].sort(() => Math.random() - 0.5);

    Q(
      Array.from(
        { length: count },
        (_, i) => shuffled[i % shuffled.length]
      )
    );
    speak(shuffled[0].question);

    E(
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Unknown Gemini API error"
);
  }

  I(0);
  A("");
  P(null);
  start.current = Date.now();
  S("live");

  setAiLoading(false);

}



function mic() {
  const SR =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SR) {
    E("Speech recognition is unavailable. Please use Chrome or type your answer.");
    return;
  }

  if (recog.current) return;

  const r = new SR();

  r.lang = "en-IN";
  r.continuous = true;
  r.interimResults = true;
  r.maxAlternatives = 1;

  r.onstart = () => {
    Li(true);
    E("");
  };

  r.onresult = (event) => {
    let finalText = "";
    let interimText = "";

    for (let i = 0; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        finalText += transcript + " ";
      } else {
        interimText += transcript;
      }
    }

    // Save only completed speech, exactly once.
    if (finalText.trim()) {
      A(previous => {
        const existing = previous.trim();
        return existing
          ? existing + " " + finalText.trim()
          : finalText.trim();
      });
    }

    // Show current speech immediately in a separate live preview.
    setInterimTranscript(interimText);
  };

  r.onerror = (event) => {
    if (event.error !== "aborted") {
      E("Microphone error: " + event.error);
    }
  };

  r.onend = () => {
    Li(false);
    recog.current = null;
    setInterimTranscript("");
  };

  try {
    recog.current = r;
    r.start();
  } catch (error) {
    recog.current = null;
    Li(false);
    E("Could not start microphone. Please try again.");
  }
}


  function stopMic() {
  if (recog.current) {
    try {
      recog.current.stop();
    } catch (error) {
      console.error("Microphone stop error:", error);
    }
  }

  Li(false);
}


async function finish(list) {
  stopMic();
  window.speechSynthesis?.cancel();

  setEvaluating(true);
  E("");

  const prompt = `
You are an expert technical interviewer and placement evaluator.

Evaluate this completed mock interview fairly.

Interview details:
- Mode: ${mode}
- Role: ${role}
- Experience level: ${level}
- Difficulty: ${difficulty}
- Company: ${company || "General"}

Questions and student answers:
${JSON.stringify(
  list.map((q, index) => ({
    questionNumber: index + 1,
    question: q.question,
    topic: q.topic || "General",
    subject: q.subject || "General",
    answer: q.userAnswer || "Not answered"
  })),
  null,
  2
)}

Requirements:
1. Evaluate every question. Return exactly ${list.length} answer objects.
2. Score each answer from 0 to 10.
3. Give unanswered questions a score of 0.
4. Evaluate technical accuracy and conceptual understanding.
5. Identify strengths and weaknesses.
6. Provide a technically correct improved sample answer.
7. Give specific suggestions for improvement.
8. Do not assume knowledge the student has not demonstrated.
9. Provide an honest overall summary.
10. Return overallScore as a number from 0 to 100.
11. Return only valid JSON. No Markdown or code fences.

Use this exact structure:
{
  "overallScore": 0,
  "summary": "Overall performance",
  "strengths": ["Strength"],
  "weaknesses": ["Weakness"],
  "recommendations": ["Recommendation"],
  "answers": [
    {
      "questionNumber": 1,
      "score": 0,
      "technicalAccuracy": "Evaluation",
      "strengths": ["Strength"],
      "weaknesses": ["Weakness"],
      "improvedAnswer": "Improved answer",
      "suggestions": ["Suggestion"]
    }
  ]
}
`;

  try {
    const response = await api.post("/ai/evaluate", { prompt });

    let aiText = String(response.data.reply || "").trim();

    // Remove Markdown code fences if Gemini adds them.
    aiText = aiText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    // Extract the JSON object from the response.
    const firstBrace = aiText.indexOf("{");
    const lastBrace = aiText.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error("Gemini did not return a valid JSON object.");
    }
console.log("Gemini evaluation response:", aiText);
    const evaluation = JSON.parse(
      aiText.substring(firstBrace, lastBrace + 1)
    );

    if (!Array.isArray(evaluation.answers)) {
      throw new Error("Gemini did not return the answer evaluations.");
    }

    // Match evaluations with their original questions.
    const evaluatedAnswers = list.map((q, index) => {
      const result = evaluation.answers.find(
        a => Number(a.questionNumber) === index + 1
      );

      const score = Number(result?.score);

      return {
        question: q.question,
        answer: q.userAnswer || "",
        topic: q.topic || "General",

        score: result && Number.isFinite(score)
          ? Math.max(0, Math.min(10, score))
          : 0,

        technicalAccuracy:
          result?.technicalAccuracy || "Not evaluated",

        strengths: Array.isArray(result?.strengths)
          ? result.strengths : [],

        weaknesses: Array.isArray(result?.weaknesses)
          ? result.weaknesses : [],

        improvedAnswer:
          result?.improvedAnswer || "Not available",

        suggestions: Array.isArray(result?.suggestions)
          ? result.suggestions : []
      };
    });

    // Calculate overall score from individual answer scores.
    const overallScore = Math.round(
      evaluatedAnswers.reduce((sum, answer) => sum + answer.score, 0)
      / Math.max(1, list.length) * 10
    );

    const rec = {
      id: "MI" + Date.now(),
      date: new Date().toISOString(),
      mode,
      role,
      score: overallScore,
      total: list.length,

      durationMinutes: Math.max(
        1,
        Math.round((Date.now() - start.current) / 60000)
      ),

      summary: evaluation.summary || "Interview evaluation completed.",

      strengths: Array.isArray(evaluation.strengths)
        ? evaluation.strengths : [],

      weaknesses: Array.isArray(evaluation.weaknesses)
        ? evaluation.weaknesses : [],

      recommendations: Array.isArray(evaluation.recommendations)
        ? evaluation.recommendations : [],

      answers: evaluatedAnswers
    };

    P(rec);
    H(h => [rec, ...h]);
    S("report");

  } catch (error) {
    console.error("Interview evaluation failed:", error);

    E("AI evaluation failed: " + error.message);

    const rec = {
      id: "MI" + Date.now(),
      date: new Date().toISOString(),
      mode,
      role,
      score: 0,
      total: list.length,

      durationMinutes: Math.max(
        1,
        Math.round((Date.now() - start.current) / 60000)
      ),

      summary: "AI evaluation could not be completed.",
      strengths: [],
      weaknesses: [],

      recommendations: [
        "Retry the AI evaluation after checking the API connection."
      ],

      answers: list.map(q => ({
        question: q.question,
        answer: q.userAnswer || "",
        topic: q.topic || "General",
        score: 0,
        technicalAccuracy: "Not evaluated",
        strengths: [],
        weaknesses: [],
        improvedAnswer: "Not available",
        suggestions: ["Retry AI evaluation."]
      })),

      evaluationFailed: true
    };

    P(rec);
    H(h => [rec, ...h]);
    S("report");

  } finally {
    setEvaluating(false);
  }
}


  function submit() {
    if (!answer.trim()) {
      E("Please enter or speak an answer first.");
      return;
    }

    const list = [...session];

    list[idx] = {
      ...list[idx],
      userAnswer: answer.trim()
    };

    Q(list);

    if (idx + 1 < list.length) {
      I(idx + 1);
      A("");
      E("");
      speak(list[idx + 1].question);
    } else {
      finish(list);
    }
  }

  const heading = (
    <div className="page-title">
      <div className="eyebrow">PLACEMENT PREPARATION</div>
      <h1>AI Mock Interview</h1>
      <p>
        Practise interviews, speak your answers and review your performance.
      </p>
    </div>
  );

  if (screen === "home") {
    return (
      <div className="mi-page">
        {heading}

        <div className="mi-stats">
          {[
            ["Interviews completed", stats.n],
            ["Average score", stats.n ? stats.avg + "%" : "—"],
            ["Best score", stats.n ? stats.best + "%" : "—"],
            ["Default questions", count]
          ].map(([a, b]) => (
            <div className="card mi-card mi-stat" key={a}>
              <span>{a}</span>
              <strong>{b}</strong>
            </div>
          ))}
        </div>

        <h2>Choose interview type</h2>

        <div className="mi-mode-grid">
          {modes.map(([id, desc]) => (
            <button
              className="card mi-card mi-mode-card"
              key={id}
              onClick={() => {
                M(id);
                S("setup");
              }}
            >
              <span className="mi-mode-icon">{id[0]}</span>
              <b>{id} Interview</b>
              <span className="mi-muted">{desc}</span>
              <span className="mi-muted">
                Configure interview →
              </span>
            </button>
          ))}
        </div>

        <div className="mi-tabs">
          <button className="active">Recent interviews</button>
          <button onClick={() => S("history")}>
            View history
          </button>
        </div>

        <div className="mi-list">
          {history.slice(0, 5).map(h => (
            <div className="mi-row" key={h.id}>
              <span>
                {h.mode} · {h.role}
                <small className="mi-muted">
                  <br />
                  {new Date(h.date).toLocaleString()}
                </small>
              </span>
              <b>{h.score}%</b>
            </div>
          ))}

          {!history.length && (
            <div className="card mi-card mi-muted">
              No interviews yet. Start your first session.
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === "setup") {
    return (
      <div className="mi-page">
        {heading}

        <button
          className="mi-secondary"
          onClick={() => S("home")}
        >
          ← Back
        </button>

        <div
          className="card mi-card"
          style={{ marginTop: 16 }}
        >
          <h2>Interview setup</h2>

          <div className="mi-form-grid">
            <label className="mi-field">
              Interview type
              <select
                value={mode}
                onChange={e => M(e.target.value)}
              >
                {modes.map(([x]) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>

            <label className="mi-field">
              Job role
              <select
                value={role}
                onChange={e => R(e.target.value)}
              >
                {jobRoles.map(group => (
                  <optgroup
                    key={group.category}
                    label={group.category}
                  >
                    {group.roles.map(job => (
                      <option key={job} value={job}>
                        {job}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label className="mi-field">
              Experience level
              <select
                value={level}
                onChange={e => L(e.target.value)}
              >
                <option>Fresher</option>
                <option>Intern</option>
                <option>Experienced</option>
              </select>
            </label>

            <label className="mi-field">
              Difficulty
              <select
                value={difficulty}
                onChange={e => D(e.target.value)}
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </label>

            <label className="mi-field">
              Questions
              <select
                value={count}
                onChange={e => C(Number(e.target.value))}
              >
                {[5, 10, 15, 20].map(n => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>

            <label className="mi-field">
              Duration
              <select
                value={duration}
                onChange={e => T(Number(e.target.value))}
              >
                {[15, 30, 45, 60].map(n => (
                  <option key={n} value={n}>
                    {n} minutes
                  </option>
                ))}
              </select>
            </label>

            <label className="mi-field">
              Mode
              <select
                value={voice ? "voice" : "text"}
                onChange={e => V(e.target.value === "voice")}
              >
                <option value="voice">
                  Voice + text fallback
                </option>
                <option value="text">Text only</option>
              </select>
            </label>

            {(mode === "Company" || mode === "Full Mock") && (
              <label className="mi-field">
                Company
                <input
                  value={company}
                  onChange={e => Co(e.target.value)}
                  placeholder="Company name"
                />
              </label>
            )}

            {mode === "Company" && (
              <label className="mi-field">
                Job description
                <textarea
                  rows="3"
                  value={jd}
                  onChange={e => J(e.target.value)}
                  placeholder="Paste the job description here..."
                />
              </label>
            )}

            {mode === "Resume" && (
              <label className="mi-field">
                Resume upload
                <input type="file" accept=".pdf,.doc,.docx" />
                <small className="mi-muted">
                  Upload UI placeholder; server-side parsing must be connected.
                </small>
              </label>
            )}
          </div>

          <div className="mi-actions">
            <button
  className="mi-primary"
  onClick={startInterview}
  disabled={aiLoading}
>
  {aiLoading ? "Generating questions..." : "Start interview →"}
</button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "live" && current) {
    return (
      <div className="mi-page">
        {heading}

        <div className="mi-row">
          <b>
            Question {idx + 1} of {session.length}
          </b>
          <span>
            {Math.round(
              ((idx + 1) / session.length) * 100
            )}
            % complete
          </span>
        </div>

        <div className="mi-progress">
          <span
            style={{
              width:
                ((idx + 1) / session.length) * 100 + "%"
            }}
          />
        </div>

        <article className="card mi-card">
          <div className="eyebrow">
            {current.subject} · {current.topic}
          </div>

          <div className="mi-question">
            {current.question}
          </div>

          <p className="mi-muted">
            Follow-up prompt: {current.interviewerProbe}
          </p>

          <button
            className="mi-secondary"
            onClick={() => speak(current.question)}
          >
            ▶ Hear question
          </button>
        </article>

        <div className="mi-voice">
          <span>
            <b>{listening ? "Listening…" : "Voice answer"}</b>
            <small className="mi-muted">
              <br />
              Speech recognition depends on browser support and permission.
            </small>
          </span>

          <button
            className="mi-primary"
            onClick={listening ? stopMic : mic}
          >
            {listening
              ? "Stop microphone"
              : "🎙 Start microphone"}
          </button>
        </div>

        <label className="mi-field">
          Your answer
          <textarea
  className="mi-answer"
  rows="6"
  value={answer + (interimTranscript ? " " + interimTranscript : "")}
  onChange={e => {
    A(e.target.value);
    setInterimTranscript("");
  }}
  placeholder="Speak or type your answer..."
/>
        </label>
        {evaluating && (
  <p className="mi-muted">
    Gemini is evaluating your interview answers. Please wait...
  </p>
)}
        {error && <p className="mi-error">{error}</p>}

        <div className="mi-actions">
          <button
  className="mi-primary"
  onClick={submit}
  disabled={evaluating}
>
  {evaluating
    ? "Evaluating..."
    : `Submit ${idx + 1 < session.length ? "& next" : "& finish"}`}
</button>

          <button
  className="mi-secondary"
  disabled={evaluating}
  onClick={() => {
    if (window.confirm("End interview now?")) {
      finish(session);
    }
  }}
>
  End interview
</button>
        </div>
      </div>
    );
  }

if (screen === "report" && report) {
  return (
    <div className="mi-page">
      {heading}

      <div
        className="card mi-card"
        style={{ textAlign: "center", padding: 30 }}
      >
        <div className="eyebrow">AI INTERVIEW PERFORMANCE</div>

        <div className="mi-report-score">
          {report.evaluationFailed ? "N/A" : `${report.score}%`}
        </div>

        <h2>Interview completed</h2>

        <p className="mi-muted">
          {report.mode} · {report.role} · {report.total} questions
        </p>

        <p className="mi-muted">
          Duration: {report.durationMinutes} minutes
        </p>

        <p>{report.summary}</p>

        {report.evaluationFailed && (
          <p className="mi-error">
            AI evaluation was unsuccessful. Your answers have been saved,
            but no performance score is available.
          </p>
        )}

        <button
          className="mi-primary"
          onClick={() => S("home")}
        >
          Back to dashboard
        </button>
      </div>

      {!report.evaluationFailed && (
        <>
          <h2>Overall strengths</h2>

          <div className="card mi-card">
            {report.strengths?.length ? (
              report.strengths.map((item, i) => (
                <p key={i}>✓ {item}</p>
              ))
            ) : (
              <p className="mi-muted">No strengths provided.</p>
            )}
          </div>

          <h2>Areas to improve</h2>

          <div className="card mi-card">
            {report.weaknesses?.length ? (
              report.weaknesses.map((item, i) => (
                <p key={i}>• {item}</p>
              ))
            ) : (
              <p className="mi-muted">No weaknesses provided.</p>
            )}
          </div>

          <h2>Recommended next steps</h2>

          <div className="card mi-card">
            {report.recommendations?.map((item, i) => (
              <p key={i}>→ {item}</p>
            ))}
          </div>
        </>
      )}

      <h2>Question-wise evaluation</h2>

      {report.answers.map((a, i) => (
        <div
          className="card mi-card"
          style={{ margin: "12px 0" }}
          key={i}
        >
          <div className="mi-row">
            <b>Question {i + 1}</b>
            <b>
              {report.evaluationFailed
                ? "Not evaluated"
                : `${a.score}/10`}
            </b>
          </div>

          <h3>{a.question}</h3>

          <p className="mi-muted">Your answer</p>
          <p>{a.answer || "Not answered"}</p>

          <p className="mi-muted">Technical accuracy</p>
          <p>{a.technicalAccuracy}</p>

          {!report.evaluationFailed && (
            <>
              <p className="mi-muted">Strengths</p>
              {a.strengths?.map((item, j) => (
                <p key={j}>✓ {item}</p>
              ))}

              <p className="mi-muted">Weaknesses</p>
              {a.weaknesses?.map((item, j) => (
                <p key={j}>• {item}</p>
              ))}

              <p className="mi-muted">Improved sample answer</p>
              <p>{a.improvedAnswer}</p>

              <p className="mi-muted">Suggestions for improvement</p>
              {a.suggestions?.map((item, j) => (
                <p key={j}>→ {item}</p>
              ))}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

  return (
    <div className="mi-page">
      {heading}

      <button
        className="mi-secondary"
        onClick={() => S("home")}
      >
        ← Dashboard
      </button>

      <h2>Interview history</h2>

      {history.map(h => (
        <div className="mi-row" key={h.id}>
          <span>
            {h.mode} · {h.role}
            <small className="mi-muted">
              <br />
              {new Date(h.date).toLocaleString()}
            </small>
          </span>
          <b>{h.score}%</b>
        </div>
      ))}
    </div>
  );
}
