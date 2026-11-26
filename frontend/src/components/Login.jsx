import { useState } from "react";

export default function Login({ onLogin }) {
  const [role, setRole] = useState("student"); // "student" | "teacher"
  const [email, setEmail] = useState("student@teams.edu");
  const [password, setPassword] = useState("student123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRoleTabChange = (newRole) => {
    setRole(newRole);
    setError("");
    if (newRole === "student") {
      setEmail("student@teams.edu");
      setPassword("student123");
    } else {
      setEmail("teacher@teams.edu");
      setPassword("teacher123");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data?.success && data.user) {
        onLogin(data.user);
      } else {
        setError(data?.error || "Login failed. Please check your credentials.");
      }
    } catch (err) {
      setError("Network error. Could not connect to authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (quickRole) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: quickRole }),
      });
      const data = await res.json();
      if (data?.success && data.user) {
        onLogin(data.user);
      } else {
        setError("Quick login failed.");
      }
    } catch {
      setError("Network error connecting to login server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Teams Branding */}
        <div className="login-card__brand">
          <div className="login-card__logo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.5 7h-3V5.5A2.5 2.5 0 0 0 14 3H6a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 6 19h8a2.5 2.5 0 0 0 2.5-2.5V15h3a2.5 2.5 0 0 0 2.5-2.5v-3A2.5 2.5 0 0 0 19.5 7zM14.5 16.5A1 1 0 0 1 13.5 17.5H6a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1h7.5a1 1 0 0 1 1 1v11zM20.5 12.5a1 1 0 0 1-1 1h-3v-5h3a1 1 0 0 1 1 1v3z"/>
            </svg>
          </div>
          <h1 className="login-card__title">Microsoft Teams</h1>
          <p className="login-card__subtitle">Classroom Portal · Sign In</p>
        </div>

        {/* Role Switcher Tabs */}
        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab ${role === "student" ? "login-tab--active" : ""}`}
            onClick={() => handleRoleTabChange("student")}
          >
            🎓 Student Portal
          </button>
          <button
            type="button"
            className={`login-tab ${role === "teacher" ? "login-tab--active" : ""}`}
            onClick={() => handleRoleTabChange("teacher")}
          >
            👨‍🏫 Teacher Portal
          </button>
        </div>

        {error && <div className="login-error">{error}</div>}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">School Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. name@teams.edu"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Signing in..." : `Sign in as ${role === "teacher" ? "Teacher" : "Student"}`}
          </button>
        </form>

        {/* Quick Demo Login Buttons */}
        <div className="login-divider">
          <span>OR QUICK DEMO ACCESS</span>
        </div>

        <div className="login-quick-actions">
          <button
            type="button"
            className="quick-btn quick-btn--student"
            onClick={() => handleQuickLogin("student")}
            disabled={loading}
          >
            <strong>Sign in as John (Student)</strong>
            <span>Grade 12 TVL E</span>
          </button>
          <button
            type="button"
            className="quick-btn quick-btn--teacher"
            onClick={() => handleQuickLogin("teacher")}
            disabled={loading}
          >
            <strong>Sign in as Prof. Santos (Teacher)</strong>
            <span>English Faculty</span>
          </button>
        </div>
      </div>
    </div>
  );
}
