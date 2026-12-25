import React, { useRef, useState } from "react";
import { FileText, UploadCloud, Sparkles, CheckCircle2, AlertCircle, Target, Download, X } from "lucide-react";
import api from "../../api";
import "./resume-analyzer.css";
/*
 * Place this file at: frontend/src/pages/resume/Resume.jsx
 * The api import assumes your api.js is at frontend/src/api.js.
 * If your api.js is at src/services/api.js, change the import to:
 * import api from "../../services/api";
 */

export default function Resume() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function chooseFile(next) {
    setError("");
    setResult(null);
    if (!next) return;
    const allowed = ["application/pdf"];
    if (!allowed.includes(next.type) && !next.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF resume.");
      return;
    }
    if (next.size > 8 * 1024 * 1024) {
      setError("File size must be 8 MB or less.");
      return;
    }
    setFile(next);
  }

  async function analyze() {
    if (!file) {
      setError("Choose a PDF resume first.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    const body = new FormData();
    body.append("file", file);
    body.append("jobDescription", jobDescription);
    try {
      const response = await api.post("/resume/analyze", body);
      setResult(response.data);
    } catch (e) {
      setError(e.response?.data?.message || e.response?.data?.error ||
        "Resume analysis failed. Check that the backend is running and try again.");
    } finally {
      setBusy(false);
    }
  }

  function downloadReport() {
    if (!result) return;
    const lines = [
      "PREPPILOT AI — RESUME ANALYSIS",
      `ATS-style score: ${result.score ?? "N/A"}/100`,
      "",
      "SUMMARY",
      result.summary || "",
      "",
      "DETECTED SKILLS",
      ...(result.skills || []).map(x => `• ${x}`),
      "",
      "STRENGTHS",
      ...(result.strengths || []).map(x => `• ${x}`),
      "",
      "AREAS TO IMPROVE",
      ...(result.weaknesses || []).map(x => `• ${x}`),
      "",
      "RECOMMENDATIONS",
      ...(result.suggestions || []).map(x => `• ${x}`),
      "",
      "JOB DESCRIPTION MATCH",
      result.jobMatch || "No job description supplied."
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "PrepPilot-Resume-Analysis.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="resume-analyzer">
      <div className="page-title">
        <div className="eyebrow">CAREER TOOLS</div>
        <h1>AI Resume Analyzer</h1>
        <p>Get actionable feedback on your resume and understand how well it matches a target role.</p>
      </div>

      <div className="resume-layout">
        <section className="card resume-panel">
          <div className="resume-panel-heading">
            <div className="resume-icon"><FileText size={21} /></div>
            <div><h3>Upload your resume</h3><p className="muted">PDF format · Maximum 8 MB</p></div>
          </div>

          <button type="button" className="resume-dropzone" onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); chooseFile(e.dataTransfer.files?.[0]); }}>
            <UploadCloud size={30} />
            <strong>{file ? file.name : "Choose a PDF or drag it here"}</strong>
            <span>{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Your resume stays in this analysis request."}</span>
            <small>Browse files</small>
          </button>
          <input ref={inputRef} type="file" accept=".pdf,application/pdf" hidden
            onChange={e => chooseFile(e.target.files?.[0])} />

          {file && <button className="resume-clear" type="button" onClick={() => { setFile(null); setResult(null); }}>
            <X size={14}/> Remove file
          </button>}

          <label className="resume-label" htmlFor="resume-jd">Job description <span>(optional)</span></label>
          <textarea id="resume-jd" className="resume-jd" rows="6"
            placeholder="Paste the job description here to get a role-specific match analysis..."
            value={jobDescription} onChange={e => setJobDescription(e.target.value)} />

          {error && <div className="resume-error"><AlertCircle size={17}/>{error}</div>}
          <button className="primary resume-analyze-btn" onClick={analyze} disabled={!file || busy}>
            <Sparkles size={17}/>{busy ? "Analyzing resume..." : "Analyze with Gemini"}
          </button>
          <p className="resume-privacy">AI feedback is guidance, not a guaranteed ATS score or hiring outcome.</p>
        </section>

        <section className="card resume-side">
          <div className="eyebrow">WHAT YOU'LL GET</div>
          <h3>A clearer picture of your resume</h3>
          {[
            ["ATS-style review", "A heuristic score with an explanation, not a real employer ATS result."],
            ["Skills extraction", "Technical skills and tools detected from your resume."],
            ["Strengths & gaps", "What is working and what could be improved."],
            ["Job match", "Relevant skills and keywords compared with your target description."]
          ].map(([title, desc]) => <div className="resume-benefit" key={title}>
            <CheckCircle2 size={18}/><div><b>{title}</b><p className="muted">{desc}</p></div>
          </div>)}
        </section>
      </div>

      {busy && <div className="card resume-loading"><div className="resume-spinner"/><b>Gemini is reviewing your resume</b><p className="muted">Extracting content and preparing recommendations. This can take a little while.</p></div>}

      {result && <section className="resume-results">
        <div className="resume-result-heading"><div><div className="eyebrow">YOUR RESULTS</div><h2>Resume analysis report</h2></div>
          <button className="resume-download" onClick={downloadReport}><Download size={16}/> Download report</button>
        </div>
        <div className="resume-result-grid">
          <div className="card resume-score-card">
            <div className="eyebrow">ATS-STYLE SCORE</div>
            <div className="resume-score">{Number.isFinite(Number(result.score)) ? result.score : "—"}<span>/100</span></div>
            <p className="muted">Indicative score based on content and structure signals.</p>
          </div>
          <div className="card resume-summary-card">
            <h3>AI summary</h3><p>{result.summary || "No summary was returned."}</p>
            {result.jobMatch && <><h4>Job description match</h4><p>{result.jobMatch}</p></>}
          </div>
        </div>
        <div className="resume-result-grid">
          <div className="card"><h3><Target size={17}/> Detected skills</h3><div className="resume-chips">
            {(result.skills || []).map((skill, i) => <span key={`${skill}-${i}`}>{skill}</span>)}
            {!result.skills?.length && <p className="muted">No skills detected.</p>}
          </div></div>
          <div className="card"><h3>Strengths</h3><ul className="resume-list">{(result.strengths || []).map((x,i)=><li key={i}>{x}</li>)}</ul></div>
        </div>
        <div className="resume-result-grid">
          <div className="card"><h3>Areas to improve</h3><ul className="resume-list">{(result.weaknesses || []).map((x,i)=><li key={i}>{x}</li>)}</ul></div>
          <div className="card"><h3>Actionable recommendations</h3><ul className="resume-list">{(result.suggestions || []).map((x,i)=><li key={i}>{x}</li>)}</ul></div>
        </div>
        {result.disclaimer && <p className="muted resume-disclaimer">{result.disclaimer}</p>}
      </section>}
    </div>
  );
}
