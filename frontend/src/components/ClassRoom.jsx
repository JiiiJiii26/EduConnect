import { useEffect, useRef, useState } from "react";

const formatPostDate = (iso) => {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const date = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${date} , ${time}`;
};

const formatDueDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d)) return value;
  const date = d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${date} - ${time}`;
};

export default function ClassRoom({ team, user, onBack }) {
  const [tab, setTab] = useState("posts");
  const [posts, setPosts] = useState([]);
  const [files, setFiles] = useState([]);

  const [showComposer, setShowComposer] = useState(false);
  const [postType, setPostType] = useState("announcement");
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  const isTeacher = user?.role === "teacher";
  const classId = encodeURIComponent(team.id);

  useEffect(() => {
    fetch(`/api/classes/${classId}/posts`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setPosts(data.data);
      })
      .catch(() => {});

    fetch(`/api/classes/${classId}/files`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setFiles(data.data);
      })
      .catch(() => {});
  }, [classId]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setError("");

    const body =
      postType === "assignment"
        ? {
            userId: user?.id,
            type: "assignment",
            title,
            dueDate: formatDueDate(dueDate),
            subject: team.teamName,
          }
        : { userId: user?.id, type: "announcement", text };

    try {
      const res = await fetch(`/api/classes/${classId}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data?.success) {
        setPosts([...data.data]);
        setText("");
        setTitle("");
        setDueDate("");
        setShowComposer(false);
      } else {
        setError(data?.error || "Could not publish the post.");
      }
    } catch {
      setError("Network error. Could not publish the post.");
    }
  };

  const handleFilePicked = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const moduleTitle = file.name.replace(/\.[^/.]+$/, "");

    try {
      const res = await fetch(`/api/classes/${classId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id, title: moduleTitle, fileName: file.name }),
      });
      const data = await res.json();
      if (data?.success) setFiles([...data.data]);
    } catch (err) {
      console.error("Failed to upload module:", err);
    }
  };

  return (
    <div className="classroom">
      <div className="classroom__top">
        <button type="button" className="classroom__icon-btn" onClick={onBack} title="Back to classes">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="classroom__heading">
          <h2 className="classroom__title">{team.teamName}</h2>
          {isTeacher && team.joinCode && (
            <span className="classroom__code">Class code: {team.joinCode}</span>
          )}
        </div>

        <button
          type="button"
          className="classroom__icon-btn"
          title="Start class meeting"
          onClick={() => alert(`Starting class meeting for ${team.teamName}...`)}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 7l-7 5 7 5V7z" />
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
        </button>
      </div>

      <div className="classroom__tabs">
        <button
          type="button"
          className={`classroom__tab ${tab === "posts" ? "classroom__tab--active" : ""}`}
          onClick={() => setTab("posts")}
        >
          POSTS
        </button>
        <button
          type="button"
          className={`classroom__tab ${tab === "files" ? "classroom__tab--active" : ""}`}
          onClick={() => setTab("files")}
        >
          FILES
        </button>
      </div>

      {tab === "posts" && (
        <div className="classroom__body">
          {isTeacher && (
            <button
              type="button"
              className="classroom__new-post"
              onClick={() => setShowComposer(!showComposer)}
            >
              <span className="classroom__avatar">{user?.avatar || "ME"}</span>
              <span className="classroom__new-post-label">
                {showComposer ? "Cancel" : "Start New Post"}
              </span>
            </button>
          )}

          {showComposer && (
            <form onSubmit={handleCreatePost} className="creator-card">
              <h3 className="creator-card__title">New post in {team.teamName}</h3>

              <div className="form-group">
                <label>Post type</label>
                <select value={postType} onChange={(e) => setPostType(e.target.value)}>
                  <option value="announcement">Announcement</option>
                  <option value="assignment">Assignment</option>
                </select>
              </div>

              {postType === "assignment" ? (
                <div className="creator-grid">
                  <div className="form-group">
                    <label>Assignment Title</label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Research"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Due Date & Time</label>
                    <input
                      type="datetime-local"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="form-group">
                  <label>Message</label>
                  <textarea
                    className="classroom__textarea"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write something to your class..."
                    rows={4}
                    required
                  />
                </div>
              )}

              {error && <div className="login-error">{error}</div>}

              <button type="submit" className="login-btn" style={{ maxWidth: "200px" }}>
                Publish
              </button>
            </form>
          )}

          {posts.length === 0 ? (
            <p className="classroom__empty">No posts yet.</p>
          ) : (
            posts.map((p) => (
              <article key={p.id} className="classroom__post">
                <div className="classroom__post-head">
                  <span className="classroom__avatar">{p.avatar}</span>
                  <div>
                    <div className="classroom__post-author">{p.authorName}</div>
                    <div className="classroom__post-date">{formatPostDate(p.createdAt)}</div>
                  </div>
                </div>

                {p.type === "assignment" ? (
                  <div className="classroom__assignment">
                    <div className="classroom__assignment-label">Assignments</div>
                    <div className="classroom__assignment-title">{p.title}</div>
                    <div className="classroom__assignment-due">Due: {p.dueDate}</div>
                  </div>
                ) : (
                  <p className="classroom__post-text">{p.text}</p>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {tab === "files" && (
        <div className="classroom__body">
          <div className="classroom__files-head">
            <h3 className="classroom__files-title">Modules</h3>
            {isTeacher && (
              <>
                <button
                  type="button"
                  className="classroom__upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                  Upload
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  style={{ display: "none" }}
                  onChange={handleFilePicked}
                />
              </>
            )}
          </div>

          {files.length === 0 ? (
            <p className="classroom__empty">No modules uploaded yet.</p>
          ) : (
            <div className="classroom__files">
              {files.map((f) => (
                <div key={f.id} className="classroom__file">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
                    <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
                  </svg>
                  <span className="classroom__file-title">{f.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}