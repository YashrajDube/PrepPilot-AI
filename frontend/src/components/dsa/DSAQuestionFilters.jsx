import React from "react";

export default function DSAQuestionFilters({
  search, setSearch, difficulty, setDifficulty, status, setStatus
}) {
  return (
    <div className="card dsa-question-filters">
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search questions..." aria-label="Search questions" />
      <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
        <option value="ALL">All difficulty</option>
        <option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
      </select>
      <select value={status} onChange={e => setStatus(e.target.value)}>
        <option value="ALL">All status</option>
        <option value="NOT_STARTED">Not started</option>
        <option value="IN_PROGRESS">Attempted</option>
        <option value="COMPLETED">Solved</option>
      </select>
    </div>
  );
}
