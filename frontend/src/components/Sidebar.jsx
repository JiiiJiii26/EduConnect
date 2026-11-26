import SideBtn from "./SideBtn.jsx";

const NAV_BUTTONS = [
  { btnName: "Team", btnImg: "M3 4h18v12H3zM9 20h6M12 16v4" },
  { btnName: "Messages", btnImg: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" },
  { btnName: "Assignments", btnImg: "M4 20l4.5-1.2L19 8.3 15.7 5 5.2 15.5z" },
  { btnName: "Calls", btnImg: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" },
];

// Sidebar.jsx = a stack of SideBtn.jsx
export default function Sidebar({ active, onSelect }) {
  return (
    <nav className="sidebar" aria-label="Main">
      {NAV_BUTTONS.map((b) => (
        <SideBtn
          key={b.btnName}
          btnName={b.btnName}
          btnImg={b.btnImg}
          isActive={active === b.btnName}
          onClick={() => onSelect(b.btnName)}
        />
      ))}
    </nav>
  );
}
