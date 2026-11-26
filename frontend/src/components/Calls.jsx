import { useEffect, useState } from "react";

export default function Calls({ user }) {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");

  const isTeacher = user?.role === "teacher";

  useEffect(() => {
    fetch("/api/calls")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setItems(data.data);
      })
      .catch(() => {});
  }, []);

  const handleScheduleCall = async (e) => {
    e.preventDefault();
    if (!title) return;

    try {
      const res = await fetch("/api/calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, time }),
      });
      const data = await res.json();
      if (data?.success && data.data) {
        setItems([...data.data]);
        setTitle("");
        setTime("");
        setShowForm(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="section-view">
      <div className="section-view__header">
        <h2 className="placeholder">Calls & Online Meetings</h2>
        {isTeacher && (
          <button
            type="button"
            className="action-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "✕ Cancel" : "+ Schedule Meeting"}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleScheduleCall} className="creator-card">
          <h3 className="creator-card__title">Schedule New Class Meeting</h3>
          <div className="creator-grid">
            <div className="form-group">
              <label>Session Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q2 Exam Review & Q&A"
                required
              />
            </div>
            <div className="form-group">
              <label>Meeting Time</label>
              <input
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="e.g. Friday, 3:00 PM - 4:00 PM"
              />
            </div>
          </div>
          <button type="submit" className="login-btn" style={{ maxWidth: "200px" }}>
            Schedule Call
          </button>
        </form>
      )}

      <div className="view-list">
        {items.map((c) => (
          <div key={c.id} className="view-card">
            <div className="view-card__badge view-card__badge--call">Call</div>
            <div className="view-card__content">
              <div className="view-card__title">{c.title}</div>
              <div className="view-card__sub">
                Host: {c.host} · {c.time} ·{" "}
                <span className="status-in-progress">{c.status}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
