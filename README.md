# MS Teams Classroom (Full-Stack)

A full-stack React and Express classroom dashboard modeled after Microsoft Teams, with separated frontend and backend architectures.

---

## 📁 Project Structure

```text
Teams ClassRoom/
├── package.json              # Root scripts to orchestrate frontend & backend
├── README.md
│
├── backend/                  # Express REST API Server
│   ├── package.json
│   ├── server.js             # Express server entry point (Port 5000)
│   ├── routes/
│   │   └── api.js            # API route definitions
│   └── data/
│       └── mockData.js       # Classes, assignments, messages, and calls store
│
└── frontend/                 # Vite + React Client
    ├── index.html
    ├── vite.config.js        # Vite config with /api reverse proxy to Port 5000
    ├── package.json
    └── src/
        ├── main.jsx          # DOM root mount
        ├── App.jsx           # App layout (Header + MainContent)
        ├── components/
        │   ├── Header.jsx    # Displays student name & section (from /api/user)
        │   ├── MainContent.jsx# Navigation state & view switcher
        │   ├── Sidebar.jsx   # Tab navigation buttons
        │   ├── SideBtn.jsx   # SVG icon nav button component
        │   ├── TeamDash.jsx  # Category stacks (from /api/classes)
        │   ├── TeamCat.jsx   # Category header + class cards
        │   ├── TeamCard.jsx  # Class card with course code & time
        │   ├── Assignments.jsx # Dynamic assignments list (from /api/assignments)
        │   ├── Messages.jsx  # Chat & announcements (from /api/messages)
        │   └── Calls.jsx     # Scheduled meetings (from /api/calls)
        └── styles/
            └── styles.css
```

---

## 🚀 How to Run

### 1. Start the Backend API (Port 5000)
```bash
cd backend
npm start
```
*Runs on `http://localhost:5000`*

### 2. Start the Frontend (Port 5173)
```bash
cd frontend
npm run dev
```
*Runs on `http://localhost:5173`*

Or from the root directory:
- Backend: `npm run start:backend`
- Frontend: `npm run dev:frontend`

---

## 🌐 API Endpoints
- `GET /api/health` - Server status check
- `GET /api/user` - Student profile (name, section)
- `GET /api/classes` - List of class categories and subject cards
- `POST /api/classes` - Add a new class card to a category
- `GET /api/assignments` - Student homework and tasks
- `GET /api/messages` - Chat messages & teacher announcements
- `GET /api/calls` - Scheduled video calls and reviews
