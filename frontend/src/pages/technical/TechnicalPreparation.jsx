import React, { useMemo, useState } from "react";
import { ArrowLeft, BookOpen, ClipboardList, Search, CheckCircle2 } from "lucide-react";
import data from "../../data/technicalPreparationData.json";
import "./technical-preparation.css";

const STORE = "pp_technical_progress_v1";

function readProgress() {
  try { return JSON.parse(localStorage.getItem(STORE) || "{}"); }
  catch { return {}; }
}

function StatCards({ total, completed, attempted }) {
  return <div className="tp-stats">
    <article className="card tp-stat"><span>Total questions</span><strong>{total}</strong><small>Across all technical subjects</small></article>
    <article className="card tp-stat"><span>Attempted</span><strong>{attempted}</strong><small>Questions answered</small></article>
    <article className="card tp-stat"><span>Completed</span><strong>{completed}</strong><small>Correct answers</small></article>
    <article className="card tp-stat"><span>Remaining</span><strong>{Math.max(0,total-attempted)}</strong><small>Questions to practise</small></article>
  </div>;
}

export default function TechnicalPreparation() {
  const [progress,setProgress] = useState(readProgress);
  const [subjectId,setSubjectId] = useState(null);
  const [topicId,setTopicId] = useState(null);
  const [tab,setTab] = useState("theory");
  const [search,setSearch] = useState("");
  const [difficulty,setDifficulty] = useState("ALL");
  const [answers,setAnswers] = useState({});
  const [revealed,setRevealed] = useState({});

  const subjects = data.subjects;
  const subject = subjects.find(s=>s.id===subjectId);
  const topic = subject?.topics.find(t=>t.id===topicId);
  const allQuestions = useMemo(()=>subjects.flatMap(s=>s.topics.flatMap(t=>t.questions)),[]);
  const attempted = Object.keys(progress).length;
  const completed = Object.values(progress).filter(v=>v==="CORRECT").length;
  const total = allQuestions.length;
  const filtered = (topic?.questions||[]).filter(q =>
    (`${q.question} ${q.difficulty}`.toLowerCase().includes(search.toLowerCase())) &&
    (difficulty==="ALL" || q.difficulty===difficulty)
  );

  function saveAnswer(q,choice) {
    const correct = choice===q.answer;
    const next = {...progress,[q.id]:correct?"CORRECT":"INCORRECT"};
    setProgress(next);
    localStorage.setItem(STORE,JSON.stringify(next));
    setAnswers(a=>({...a,[q.id]:choice}));
    setRevealed(r=>({...r,[q.id]:true}));
  }

  function backToSubjects(){setSubjectId(null);setTopicId(null);setSearch("");}
  function backToTopics(){setTopicId(null);setSearch("");}

  return <section className="tp-page">
    {!subject ? <>
      <div className="page-title"><div className="eyebrow">PLACEMENT PREPARATION</div><h1>Technical Preparation</h1><p>Build strong fundamentals with structured theory and topic-wise interview practice.</p></div>
      <StatCards total={total} completed={completed} attempted={attempted}/>
      <div className="tp-section-heading"><h2>Choose a subject</h2><span>{subjects.length} subjects · {allQuestions.length} practice questions</span></div>
      <div className="tp-subject-grid">
        {subjects.map(s=><button type="button" className="card tp-subject-card" key={s.id} onClick={()=>setSubjectId(s.id)}>
          <div className="tp-subject-top"><span className="tp-symbol">{s.icon}</span><span className="tp-arrow">Explore →</span></div>
          <h3>{s.name}</h3><p>{s.description}</p>
          <div className="tp-subject-foot"><span>{s.topics.length} topics</span><b>{s.topics.reduce((n,t)=>n+t.questions.length,0)} questions</b></div>
        </button>)}
      </div>
    </> : !topic ? <>
      <div className="tp-breadcrumb"><button onClick={backToSubjects}><ArrowLeft size={15}/> All subjects</button><span>/</span><b>{subject.name}</b></div>
      <div className="page-title"><div className="eyebrow">TECHNICAL PREPARATION / SUBJECT</div><h1>{subject.name}</h1><p>{subject.description}</p></div>
      <div className="tp-topic-grid">
        {subject.topics.map(t=><button type="button" className="card tp-topic-card" key={t.id} onClick={()=>{setTopicId(t.id);setTab("theory");}}>
          <span className="tp-topic-index">TOPIC {String(subject.topics.indexOf(t)+1).padStart(2,"0")}</span>
          <h3>{t.name}</h3><p>{t.questions.length} practice questions</p><span className="tp-topic-link">Study topic →</span>
        </button>)}
      </div>
    </> : <>
      <div className="tp-breadcrumb"><button onClick={backToSubjects}>Subjects</button><span>/</span><button onClick={backToTopics}>{subject.name}</button><span>/</span><b>{topic.name}</b></div>
      <div className="page-title tp-topic-title"><div className="eyebrow">{subject.name.toUpperCase()} / TOPIC</div><h1>{topic.name}</h1><p>Understand the concept, then check your knowledge with practice questions.</p></div>
      <div className="tp-tabs">
        <button className={tab==="theory"?"active":""} onClick={()=>setTab("theory")}><BookOpen size={16}/> Theory & notes</button>
        <button className={tab==="practice"?"active":""} onClick={()=>setTab("practice")}><ClipboardList size={16}/> Practice questions ({topic.questions.length})</button>
      </div>
      {tab==="theory" ? <div className="tp-theory">
        <article className="card tp-theory-card"><div className="tp-card-label">CORE CONCEPT</div><h2>Definition</h2><p>{topic.definition}</p></article>
        <article className="card tp-theory-card"><div className="tp-card-label">HOW IT WORKS</div><h2>Working and internals</h2><p>{topic.working}</p></article>
        <article className="card tp-theory-card"><div className="tp-card-label">INTERVIEW REVISION</div><h2>Important points</h2><ul>{topic.keyPoints.map((p,i)=><li key={i}>{p}</li>)}</ul></article>
        <article className="card tp-theory-card"><div className="tp-card-label">PRACTICAL GUIDANCE</div><h2>Common mistakes and tips</h2><p>{topic.tips}</p></article>
        <div className="tp-theory-actions"><button className="primary" onClick={()=>setTab("practice")}>Start practice questions →</button></div>
      </div> : <>
        <div className="tp-tools"><label className="tp-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search questions..."/></label><select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="ALL">All difficulties</option><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option></select></div>
        <p className="tp-count">Showing {filtered.length} of {topic.questions.length} questions · Select an option to check your answer and explanation.</p>
        {filtered.map((q,i)=><article className="card tp-question" key={q.id}>
          <div className="tp-qhead"><b>QUESTION {i+1} · {q.difficulty}</b>{progress[q.id]==="CORRECT"&&<span className="tp-correct-tag"><CheckCircle2 size={14}/> Correct</span>}</div>
          <h3>{q.question}</h3>
          <div className="tp-options">{q.options.map((option,j)=>{
            const selected=answers[q.id]===j, shown=!!revealed[q.id];
            return <button type="button" key={j} disabled={shown} className={"tp-option"+(selected?" selected":"")+(shown&&j===q.answer?" correct":"")+(shown&&selected&&j!==q.answer?" wrong":"")} onClick={()=>saveAnswer(q,j)}>
              <b>{String.fromCharCode(65+j)}</b><span>{option}</span>
            </button>;
          })}</div>
          {revealed[q.id]&&<div className="tp-explain"><b>{answers[q.id]===q.answer?"Correct answer":"Not quite — review this concept"}</b><p>{q.explanation}</p><button type="button" onClick={()=>{setRevealed(r=>({...r,[q.id]:false}));setAnswers(a=>({...a,[q.id]:undefined}));}}>Try again</button></div>}
        </article>)}
        {!filtered.length&&<div className="card tp-empty">No questions match this search or difficulty.</div>}
      </>}
    </>}
  </section>;
}
