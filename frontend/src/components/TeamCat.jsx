import TeamCard from "./TeamCard.jsx";

// TeamCat.jsx = a category title with TeamCard.jsx items inside
export default function TeamCat({ category, teams }) {
  return (
    <div className="teamcat">
      <h2 className="teamcat__title">{category}</h2>
      <div className="teamcat__cards">
        {teams.map((t) => (
          <TeamCard key={t.id} {...t} />
        ))}
      </div>
    </div>
  );
}
