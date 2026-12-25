import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import api from "../../api";
import questionsData from "../../data/dsaQuestions.json";
import DSADashboard from "./DSADashboard";
import DSATopicPage from "./DSATopicPage";
import "./dsa-ui.css";

const slug = value => value.toLowerCase().replace(/&/g,"and")
  .replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");

export default function DSASection() {
  const navigate=useNavigate();
  const [records,setRecords]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const questions=Array.isArray(questionsData)?questionsData:[];
  const progress=useMemo(()=>{
    const map={};
    records.forEach(record=>{
      const match=(record.description||"").match(/Question ID:\s*(PP-\d+)/);
      if(match) map[match[1]]=record.status||"NOT_STARTED";
    });
    return map;
  },[records]);

  async function refresh(){
    setError("");
    try {
      const response=await api.get("/workspace/dsa");
      setRecords(Array.isArray(response.data)?response.data:[]);
    } catch(e) {
      setError(e.response?.data?.message||"Could not load DSA progress.");
    } finally { setLoading(false); }
  }
  useEffect(()=>{refresh();},[]);

  async function updateStatus(question,nextStatus){
    setError("");
    const old=records.find(r=>(r.description||"").includes(`Question ID: ${question.id}`));
    const payload={
      title:question.title,
      description:`Question ID: ${question.id} | Topic: ${question.topic} | Placement question bank`,
      difficulty:question.difficulty,
      status:nextStatus,
      score:old?.score??null
    };
    try {
      if(old) await api.put(`/workspace/dsa/${old.id}`,payload);
      else await api.post("/workspace/dsa",payload);
      await refresh();
    } catch(e) {
      setError(e.response?.data?.message||"Could not save progress. Please sign in again.");
    }
  }

  const topics=[...new Set(questions.map(q=>q.topic))];
  if(loading) return <div className="card">Loading DSA question bank...</div>;

  return <section className="dsa-ui">
    {error&&<div className="error">{error}</div>}
    <Routes>
      <Route index element={<DSADashboard questions={questions} progress={progress}
        onOpenTopic={topic=>navigate(`/dsa/${slug(topic)}`)}/>}/>
      {topics.map(topic=><Route key={topic} path={slug(topic)} element={
        <DSATopicPage topic={topic} questions={questions.filter(q=>q.topic===topic)}
          progress={progress} onStatusChange={updateStatus}
          onBack={()=>navigate("/dsa")}/>
      }/>)}
      <Route path="*" element={<DSADashboard questions={questions} progress={progress}
        onOpenTopic={topic=>navigate(`/dsa/${slug(topic)}`)}/>}/>
    </Routes>
  </section>;
}
