import React from "react";
import { ArrowUpRight } from "lucide-react";

export default function DSATopicCard({ topic, questions, progress, onClick }) {
  const solved = questions.filter(q => progress[q.id] === "COMPLETED").length;
  const percent = questions.length ? Math.round((solved / questions.length) * 100) : 0;
  return (
    <button className="card dsa-topic-card" onClick={onClick} type="button">
      <div className="dsa-topic-card-head">
        <span className="dsa-topic-symbol">{topic.slice(0, 2)}</span>
        <ArrowUpRight size={17} />
      </div>
      <h3>{topic}</h3>
      <p>{questions.length} questions</p>
      <div className="dsa-topic-progress"><span style={{ width: `${percent}%` }} /></div>
      <div className="dsa-topic-foot"><small>{solved} solved</small><b>{percent}%</b></div>
    </button>
  );
}
