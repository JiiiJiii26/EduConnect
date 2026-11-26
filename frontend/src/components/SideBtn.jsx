// Usage (from the whiteboard): <SideBtn btnName="Team" btnImg="..." />
// btnImg is an SVG path so each button can show its own icon.
export default function SideBtn({ btnName, btnImg, isActive, onClick }) {
  return (
    <button
      type="button"
      className={`sidebtn ${isActive ? "sidebtn--active" : ""}`}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
    >
      <svg
        aria-hidden="true"
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={btnImg} />
      </svg>
      <span>{btnName}</span>
    </button>
  );
}
