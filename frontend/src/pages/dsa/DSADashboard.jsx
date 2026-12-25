import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import DSAStatCards from "../../components/dsa/DSAStatCards";
import DSATopicCard from "../../components/dsa/DSATopicCard";

export default function DSADashboard({ questions, progress, onOpenTopic }) {
  const [tab, setTab] = useState("topics");
  const [search, setSearch] = useState("");
  const topics = useMemo(() => [...new Set(questions.map(q => q.topic))], [questions]);
  const solved = questions.filter(q => progress[q.id] === "COMPLETED").length;
  const inProgress = questions.filter(q => progress[q.id] === "IN_PROGRESS").length;
  const visibleTopics = topics.filter(t => t.toLowerCase().includes(search.toLowerCase()));

  return <>
    <div className="page-title">
      <div className="eyebrow">DSA TRACKER</div>
      <h1>DSA Preparation</h1>
      <p>Practice curated coding problems, track your progress and get placement-ready.</p>
    </div>
    <DSAStatCards total={questions.length} solved={solved}
      inProgress={inProgress} remaining={questions.length-solved-inProgress}/>
    <div className="dsa-topic-toolbar">
      <div className="dsa-topic-tabs">
        <button className={tab==="topics"?"active":""} onClick={()=>setTab("topics")}>Topic wise</button>
        <button className={tab==="all"?"active":""} onClick={()=>setTab("all")}>All questions</button>
      </div>
      <label className="dsa-topic-search"><Search size={16}/>
        <input placeholder="Search a topic..." value={search} onChange={e=>setSearch(e.target.value)}/>
      </label>
    </div>
    {tab === "topics" ? (
      <div className="dsa-topic-grid">
        {visibleTopics.map(topic => <DSATopicCard key={topic} topic={topic}
          questions={questions.filter(q=>q.topic===topic)} progress={progress}
          onClick={()=>onOpenTopic(topic)}/>)}
      </div>
    ) : (
      <div className="card dsa-all-topics-list">
        {topics.map(topic=><button key={topic} onClick={()=>onOpenTopic(topic)}>
          <span>{topic}</span><span>{questions.filter(q=>q.topic===topic).length} questions →</span>
        </button>)}
      </div>
    )}
  </>;
}
