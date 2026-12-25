import React from "react";

export default function DSAStatCards({ total, solved, inProgress, remaining }) {
  const stats = [
    ["Total questions", total, "All topics"],
    ["Solved", solved, "Completed"],
    ["In progress", inProgress, "Currently practicing"],
    ["Not started", remaining, "Left to practice"],
  ];
  return (
    <div className="dsa-overview-stats">
      {stats.map(([label, value, hint]) => (
        <div className="card dsa-overview-stat" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
          <small>{hint}</small>
        </div>
      ))}
    </div>
  );
}
