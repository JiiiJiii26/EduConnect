import { useState } from "react";
import Sidebar from "./Sidebar.jsx";
import TeamDash from "./TeamDash.jsx";
import Messages from "./Messages.jsx";
import Assignments from "./Assignments.jsx";
import Calls from "./Calls.jsx";

// MainContent.jsx = Sidebar.jsx on the left, and one of
// teamdash / messages / assignments / calls on the right
const VIEWS = {
  Team: TeamDash,
  Messages,
  Assignments,
  Calls,
};

export default function MainContent({ user }) {
  const [active, setActive] = useState("Team");
  const View = VIEWS[active] || TeamDash;

  return (
    <main className="main">
      <Sidebar active={active} onSelect={setActive} />
      <section className="main__view">
        <View user={user} />
      </section>
    </main>
  );
}
