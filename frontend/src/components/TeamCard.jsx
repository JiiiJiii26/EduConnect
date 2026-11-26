// TeamCard.jsx = icon box + Team Name
export default function TeamCard({ id, teamName, time, tone }) {
  return (
    <article className={`teamcard teamcard--${tone}`}>
      <div className="teamcard__icon">{id}</div>
      <div className="teamcard__info">
        <div className="teamcard__name">{teamName}</div>
        {time && <div className="teamcard__time">{time}</div>}
      </div>
    </article>
  );
}
