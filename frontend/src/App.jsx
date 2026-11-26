import { useState, useEffect } from "react";
import Header from "./components/Header.jsx";
import MainContent from "./components/MainContent.jsx";
import Login from "./components/Login.jsx";

// App.jsx = Top-level manager handling user session, Header, and MainContent
export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("teams_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (userData) => {
    setUser(userData);
    try {
      localStorage.setItem("teams_user", JSON.stringify(userData));
    } catch {}
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {}
    setUser(null);
    try {
      localStorage.removeItem("teams_user");
    } catch {}
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Header user={user} onLogout={handleLogout} />
      <MainContent user={user} />
    </div>
  );
}
