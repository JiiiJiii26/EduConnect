import { useEffect, useState } from "react";
import TeamCard from "./TeamCard.jsx";
import ClassRoom from "./ClassRoom.jsx";

export default function TeamDash({ user }) {
  const [classes, setClasses] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [panel, setPanel] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [joinCode, setJoinCode] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [days, setDays] = useState("");
  const [time, setTime] = useState("");

  const isTeacher = user?.role === "teacher";
  const firstName = (user?.name || "").replace(/^(Prof\.|Mr\.|Ms\.|Mrs\.)\s*/, "").split(" ")[0] || "there";

  const loadClasses = () => {
    fetch(`/api/classes?userId=${user?.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.data)) setClasses(data.data);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  };

  useEffect(() => {
    loadClasses();
  }, [user?.id]);

  const togglePanel = (which) => {
    setMessage({ type: "", text: "" });
    setPanel(panel === which ? null : which);
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    try {
      const res = await fetch("/api/classes/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id, code: joinCode }),
      });
      const data = await res.json();
      if (data?.success) {
        setClasses(data.data);
        setJoinCode("");
        setPanel(null);
        setMessage({ type: "ok", text: `You joined ${data.joined}.` });
      } else {
        setMessage({ type: "error", text: data?.error || "Could not join the class." });
      }
    } catch {
      setMessage({ type: "error", text: "Network error. Could not join the class." });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id, id: code, teamName: name, days, time }),
      });
      const data = await res.json();
      if (data?.success) {
        setClasses(data.data);
        setCode("");
        setName("");
        setDays("");
        setTime("");
        setPanel(null);
        setMessage({ type: "ok", text: "Classroom created. Share its class code with your students." });
      } else {
        setMessage({ type: "error", text: data?.error || "Could not create the classroom." });
      }
    } catch {
      setMessage({ type: "error", text: "Network error. Could not create the classroom." });
    }
  };

  if (selectedTeam) {
    return <ClassRoom team={selectedTeam} user={user} onBack={() => setSelectedTeam(null)} />;
  }

  const joinForm = panel === "join" && (
    <form onSubmit={handleJoin} className="creator-card">
      <h3 className="creator-card__title">Join a classroom</h3>
      <div className="form-group">
        <label>Class code (ask your teacher)</label>
        <input
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          placeholder="e.g. ENG-4F9K"
          required
        />
      </div>
      <button type="submit" className="login-btn" style={{ maxWidth: "200px" }}>
        Join
      </button>
    </form>
  );

  const createForm = panel === "create" && (
    <form onSubmit={handleCreate} className="creator-card">
      <h3 className="creator-card__title">Create a classroom</h3>
      <div className="creator-grid">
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
          <label>Days</label>
          <input
            value={days}
            onChange={(e) => setDays(e.target.value)}
            placeholder="Monday - Friday"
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
      </div>
      <button type="submit" className="login-btn" style={{ maxWidth: "200px" }}>
        Create Classroom
      </button>
    </form>
  );

  const messageBox = message.text && (
    <div className={message.type === "ok" ? "home-notice" : "login-error"}>{message.text}</div>
  );

  if (!loaded) {
    return <div className="teamdash" />;
  }

  if (classes.length === 0) {
    return (
      <div className="teamdash">
        <h2 className="empty-room__brand">Bonjour!</h2>

        <section className="empty-room">
          <div className="empty-room__text">
            <h1 className="empty-room__headline">
              Connect
              <br />
              Now
            </h1>
            <p className="empty-room__sub">
              You are not in any classroom yet.{" "}
              {isTeacher
                ? "Create your first classroom and share its code with your students."
                : "Join a classroom with the code from your teacher."}
            </p>

            <div className="home-actions">
              <button type="button" className="home-btn home-btn--primary" onClick={() => togglePanel("join")}>
                Join Classroom
              </button>
              {isTeacher && (
                <button type="button" className="home-btn home-btn--secondary" onClick={() => togglePanel("create")}>
                  Create Classroom
                </button>
              )}
            </div>

            {messageBox}
            {joinForm}
            {createForm}
          </div>

          <div className="empty-room__art" aria-hidden="true">
            <svg className="empty-room__line" viewBox="0 0 300 300" fill="none">
              <path d="M70 70 C 150 60, 250 100, 230 150 S 90 200, 80 230" stroke="#4ab0da" strokeWidth="2" strokeDasharray="5 6" />
            </svg>
            <div className="empty-room__bubble empty-room__bubble--a">🎒</div>
            <div className="empty-room__bubble empty-room__bubble--b">💻</div>
            <div className="empty-room__bubble empty-room__bubble--c">📚</div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="teamdash">
      <section className="home-top">
        <div className="home-greeting">
          <h2 className="home-greeting__hi">Hi, {firstName}!</h2>
          <p className="home-greeting__detail">{user?.detail}</p>
        </div>
        <div className="home-avatar" aria-hidden="true">
          {user?.avatar || "ME"}
        </div>
      </section>

      <div className="home-actions">
        <button type="button" className="home-btn home-btn--primary" onClick={() => togglePanel("join")}>
          Join Classroom
        </button>
        {isTeacher && (
          <button type="button" className="home-btn home-btn--secondary" onClick={() => togglePanel("create")}>
            Create Classroom
          </button>
        )}
      </div>

      {messageBox}
      {joinForm}
      {createForm}

      <div className="teamcat__cards">
        {classes.map((c, i) => (
          <TeamCard
            key={c.id}
            {...c}
            tone={i % 2 === 0 ? "light" : "dark"}
            onSelect={() => setSelectedTeam(c)}
          />
        ))}
      </div>
    </div>
  );
}