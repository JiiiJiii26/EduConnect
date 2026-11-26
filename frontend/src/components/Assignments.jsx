import { useEffect, useState } from "react";

export default function Assignments({ user }) {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  const isTeacher = user?.role === "teacher";

  useEffect(() => {
    fetch("/api/assignments")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setItems(data.data);
      })
      .catch(() => {});
  }, []);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!subject || !title) return;

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, title, dueDate }),
      });
      const data = await res.json();
      if (data?.success && data.data) {
        setItems([...data.data]);
        setSubject("");
        setTitle("");
        setDueDate("");
        setShowForm(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="section-view">
      <div className="section-view__header">
        <h2 className="placeholder">Assignments</h2>
        {isTeacher && (
          <button
            type="button"
            className="action-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "✕ Cancel" : "+ Create Assignment"}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreateAssignment} className="creator-card">
          <h3 className="creator-card__title">Post New Assignment</h3>
          <div className="creator-grid">
            <div className="form-group">
              <label>Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. English, Science"
                required
              />
            </div>
            <div className="form-group">
              <label>Assignment Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Research paper draft"
                required
              />
            </div>
            <div className="form-group">
              <label>Due Date & Time</label>
              <input
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="e.g. Dec 5, 2026 - 11:59 PM"
              />
            </div>
          </div>
          <button type="submit" className="login-btn" style={{ maxWidth: "200px" }}>
            Publish Assignment
          </button>
        </form>
      )}

      <div className="view-list">
        {items.map((a) => (
          <div key={a.id} className="view-card">
            <div className="view-card__badge">{a.subject}</div>
            <div className="view-card__content">
              <div className="view-card__title">{a.title}</div>
              <div className="view-card__sub">
                Due: {a.dueDate} ·{" "}
                <span className={`status-${a.status.toLowerCase().replace(" ", "-")}`}>
                  {a.status}
                </span>
                {a.createdBy && <span className="view-card__by"> · by {a.createdBy}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
