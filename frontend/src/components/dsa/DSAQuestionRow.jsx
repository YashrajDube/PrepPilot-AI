
import React from "react";
import { ExternalLink } from "lucide-react";

export default function DSAQuestionRow({
  question,
  status,
  onStatusChange
}) {
  // Prefer an exact URL or slug from the question data.
  const slug =
    question.slug ||
    question.title
      ?.toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const questionUrl =
    question.url ||
    question.link ||
    `https://leetcode.com/problems/${slug}/`;

  const isDone = status === "COMPLETED";

  return (
    <article className="card dsa-question-row">
      <div className="dsa-question-main">
        <div className="dsa-question-tags">
          <span className="dsa-question-id">
            #{question.id}
          </span>

          <span
            className={`difficulty ${question.difficulty?.toLowerCase()}`}
          >
            {question.difficulty}
          </span>
        </div>

        <a
          className="dsa-question-title"
          href={questionUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {question.title}
        </a>

        <p className="dsa-question-topic">
          {question.topic}
        </p>
      </div>

      <div className="dsa-question-actions">
        <label className={`dsa-done-control ${isDone ? "is-done" : ""}`}>
  <input
    type="checkbox"
    checked={isDone}
    onChange={(e) =>
      onStatusChange(
        e.target.checked ? "COMPLETED" : "NOT_STARTED"
      )
    }
  />
  <span>{isDone ? "Completed" : "Mark as Done"}</span>
</label>

        <a
          className="dsa-solve-link"
          href={questionUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={16} />
          Solve
        </a>
      </div>
    </article>
  );
}
