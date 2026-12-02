export default function TeamCard({ id, teamName, days, time, tone, onSelect }) {
  const handleKeyDown = (e) => {
    if (onSelect && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onSelect();
    }
  };

  return (
    <article
      className={`teamcard teamcard--${tone} ${onSelect ? "teamcard--clickable" : ""}`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
    >
      <div className="teamcard__code">{id}</div>
      <div className="teamcard__info">
        <div className="teamcard__name">{teamName}</div>
        {days && <div className="teamcard__time">{days}</div>}
        {time && <div className="teamcard__time">{time}</div>}
      </div>
    </article>
  );
}