import React, { useEffect, useMemo, useState } from "react";
import "./admin-portal.css";
import api from "../../api";

/*
 * Admin-only UI. The backend must enforce ADMIN role on every /api/admin/** endpoint.
 * This UI check is only for navigation/UX; it is NOT a security boundary.
 */
const sections = [
  ["overview", "Overview"], ["students", "Students"], ["dsa", "DSA Questions"],
  ["aptitude", "Aptitude"], ["companies", "Companies"], ["interviews", "Interviews"],
  ["planner", "Study Planner"], ["announcements", "Announcements"],
  ["reports", "Reports"], ["security", "Security"]
];

export default function AdminPortal() {
  const [section, setSection] = useState("overview");
  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // The server derives the current user from the JWT; never trust a role sent by React.
        const me = await api.get("/auth/me");
        if (!alive) return;
        if (me.data?.role !== "ADMIN" && !(me.data?.roles || []).includes("ROLE_ADMIN")) {
          setError("This account is not authorised to access the Admin Portal.");
          setLoading(false);
          return;
        }
        const [s, u] = await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/students")
        ]);
        if (!alive) return;
        setSummary(s.data);
        setStudents(Array.isArray(u.data) ? u.data : (u.data?.content || []));
      } catch (e) {
        if (!alive) return;
        setError(e.response?.status === 403
          ? "Access denied. This portal is restricted to the configured administrator."
          : "Could not load admin data. Confirm the backend admin endpoints are installed and the server is running.");
      } finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  const cards = useMemo(() => [
    ["Registered students", summary?.totalStudents ?? "—"],
    ["Active students", summary?.activeStudents ?? "—"],
    ["DSA submissions", summary?.totalDsaSolved ?? "—"],
    ["Mock tests attempted", summary?.mockTestsAttempted ?? "—"],
    ["AI interviews", summary?.interviewsCompleted ?? "—"],
    ["Company profiles", summary?.companyCount ?? "—"]
  ], [summary]);

  if (loading) return <main className="admin-shell"><div className="admin-loading">Loading secure Admin Portal…</div></main>;
  if (error) return <main className="admin-shell"><section className="admin-denied"><span>SECURE AREA</span><h1>Admin access restricted</h1><p>{error}</p></section></main>;

  return <main className="admin-shell">
    <header className="admin-header">
      <div><span className="admin-eyebrow">PREPPILOT AI · CONTROL CENTRE</span><h1>Admin Portal</h1><p>Manage platform activity and placement preparation content.</p></div>
      <span className="admin-secure">● Private administrator access</span>
    </header>
    <nav className="admin-nav">{sections.map(([id, label]) =>
      <button key={id} className={section === id ? "active" : ""} onClick={() => setSection(id)}>{label}</button>
    )}</nav>
    {section === "overview" && <>
      <div className="admin-cards">{cards.map(([label, value]) => <article className="admin-card" key={label}><small>{label}</small><strong>{value}</strong></article>)}</div>
      <section className="admin-panel"><h2>Platform overview</h2><p>Use the sections above to manage students and learning content. Statistics are loaded from secured backend endpoints.</p></section>
    </>}
    {section === "students" && <section className="admin-panel"><h2>Student management</h2>
      <div className="admin-table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Role</th></tr></thead>
        <tbody>{students.map((s, i) => <tr key={s.id ?? i}><td>{s.name || "—"}</td><td>{s.email || "—"}</td><td>{s.active === false ? "Inactive" : "Active"}</td><td>{s.role || "STUDENT"}</td></tr>)}</tbody>
      </table></div>{!students.length && <p>No student records returned.</p>}</section>}
    {section !== "overview" && section !== "students" && <section className="admin-panel"><h2>{sections.find(x => x[0] === section)?.[1]}</h2><p>This management section is reserved in the portal navigation. Connect it to its corresponding secured CRUD endpoint before using it to modify production data.</p></section>}
  </main>;
}
