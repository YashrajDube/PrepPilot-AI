import React, { useMemo, useState } from "react";
import { ChevronLeft } from "lucide-react";
import DSAStatCards from "../../components/dsa/DSAStatCards";
import DSAQuestionFilters from "../../components/dsa/DSAQuestionFilters";
import DSAQuestionRow from "../../components/dsa/DSAQuestionRow";

export default function DSATopicPage({ topic, questions, progress, onStatusChange, onBack }) {
  const [search,setSearch]=useState("");
  const [difficulty,setDifficulty]=useState("ALL");
  const [status,setStatus]=useState("ALL");
  const solved=questions.filter(q=>progress[q.id]==="COMPLETED").length;
  const inProgress=questions.filter(q=>progress[q.id]==="IN_PROGRESS").length;
  const filtered=useMemo(()=>questions.filter(q=>
    q.title.toLowerCase().includes(search.toLowerCase()) &&
    (difficulty==="ALL"||q.difficulty===difficulty) &&
    (status==="ALL"||(progress[q.id]||"NOT_STARTED")===status)
  ),[questions,search,difficulty,status,progress]);

  return <>
    <div className="dsa-breadcrumb"><button onClick={onBack}><ChevronLeft size={15}/> DSA Tracker</button><span>/</span><b>{topic}</b></div>
    <div className="page-title dsa-topic-title">
      <div className="eyebrow">DSA TRACKER / TOPIC</div>
      <h1>{topic}</h1>
      <p>Practice {topic} problems and keep track of your placement preparation.</p>
    </div>
    <DSAStatCards total={questions.length} solved={solved}
      inProgress={inProgress} remaining={questions.length-solved-inProgress}/>
    <DSAQuestionFilters search={search} setSearch={setSearch}
      difficulty={difficulty} setDifficulty={setDifficulty}
      status={status} setStatus={setStatus}/>
    <div className="dsa-list-heading"><b>{filtered.length} questions</b><span>Progress saved to your account</span></div>
    <div className="dsa-question-list">
      {filtered.map(q=><DSAQuestionRow key={q.id} question={q}
        status={progress[q.id]||"NOT_STARTED"}
        onStatusChange={next=>onStatusChange(q,next)}/>)}
      {filtered.length===0&&<div className="card dsa-empty">No questions found for these filters.</div>}
    </div>
    <p className="dsa-disclaimer">LeetCode opens a title search to help you select the matching problem.</p>
  </>;
}
