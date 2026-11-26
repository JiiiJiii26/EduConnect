export default function Header({ user, onLogout }) {
  const isTeacher = user?.role === "teacher";

  return (
    <header className="header">
      <div className="header__left">
        <h1 className="header__title">Classroom</h1>
        <span className={`header__badge ${isTeacher ? "header__badge--teacher" : "header__badge--student"}`}>
          {isTeacher ? "Teacher Mode" : "Student Mode"}
        </span>
      </div>

      <div className="header__right">
        <div className="header__user-info">
          <span className="header__user-name">Hi, {user?.name || "User"}!</span>
          <span className="header__user-detail">{user?.detail || ""}</span>
        </div>
        <button
          type="button"
          className="header__logout-btn"
          onClick={onLogout}
          title="Sign out or switch between Teacher and Student"
        >
          Switch Account
        </button>
      </div>
    </header>
  );
}
