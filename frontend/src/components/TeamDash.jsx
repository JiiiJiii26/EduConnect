import { useEffect, useState } from "react";
import TeamCat from "./TeamCat.jsx";

const DEFAULT_CATEGORIES = [
  {
    category: "Morning classes",
    teams: [
      { id: "ENG", teamName: "English", time: "7:30AM - 8:30AM", tone: "light" },
      { id: "SCI", teamName: "Science", time: "8:30AM - 9:30AM", tone: "dark" },
    ],
  },
  {
    category: "Late morning classes",
    teams: [
      { id: "FIL", teamName: "Filipino", time: "", tone: "light" },
      { id: "AP", teamName: "Araling Panlipunan", time: "8:30AM - 10:30AM", tone: "dark" },
    ],
  },
];

// TeamDash.jsx = stack of TeamCat.jsx
export default function TeamDash({ user }) {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [showAddForm, setShowAddForm] = useState(false);
  const [category, setCategory] = useState("Morning classes");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [tone, setTone] = useState("light");

  const isTeacher = user?.role === "teacher";

  useEffect(() => {
    fetch("/api/classes")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.data)) {
          setCategories(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!code || !name) return;

    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          team: {
            id: code.toUpperCase().trim(),
            teamName: name.trim(),
            time: time.trim(),
            tone,
          },
        }),
      });
      const data = await res.json();
      if (data?.success && data.data) {
        setCategories([...data.data]);
        setCode("");
        setName("");
        setTime("");
        setShowAddForm(false);
      }
    } catch (err) {
      console.error("Failed to add class:", err);
    }
  };

  return (
    <div className="teamdash">
      <div className="teamdash__top">
        {isTeacher && (
          <button
            type="button"
            className="action-btn"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? "✕ Cancel" : "+ Create New Class"}
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleAddClass} className="creator-card">
          <h3 className="creator-card__title">Add Class to Schedule</h3>
          <div className="creator-grid">
            <div className="form-group">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Morning classes">Morning classes</option>
                <option value="Late morning classes">Late morning classes</option>
                <option value="Afternoon classes">Afternoon classes</option>
              </select>
            </div>
            <div className="form-group">
              <label>Course Code (e.g. MATH)</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="MATH"
                maxLength={5}
                required
              />
            </div>
            <div className="form-group">
              <label>Subject Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="General Mathematics"
                required
              />
            </div>
            <div className="form-group">
              <label>Schedule Time</label>
              <input
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:30AM - 11:30AM"
              />
            </div>
            <div className="form-group">
              <label>Card Color</label>
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="light">Sky Blue (Light)</option>
                <option value="dark">Teams Purple (Dark)</option>
              </select>
            </div>
          </div>
          <button type="submit" className="login-btn" style={{ maxWidth: "200px" }}>
            Add Class
          </button>
        </form>
      )}

      {categories.map((c) => (
        <TeamCat key={c.category} category={c.category} teams={c.teams} />
      ))}
    </div>
  );
}
