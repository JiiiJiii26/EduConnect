import { Router } from "express";
import {
  users,
  activeUser,
  setActiveUser,
  groupChats,
  getThreadId,
  chatMessages,
  classes,
  assignments,
  calls,
  classPosts,
  classFiles,
} from "../data/mockData.js";

const router = Router();

router.post("/login", (req, res) => {
  const { email, password, role } = req.body;

  let foundUser = null;
  if (role) {
    foundUser = users.find((u) => u.role.toLowerCase() === role.toLowerCase());
  } else if (email && password) {
    foundUser = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
  }

  if (!foundUser) {
    return res.status(401).json({
      success: false,
      error: "Invalid email or password. Please try again.",
    });
  }

  setActiveUser(foundUser);
  const { password: _, ...safeUser } = foundUser;
  res.json({ success: true, user: safeUser });
});

router.post("/logout", (req, res) => {
  setActiveUser(null);
  res.json({ success: true, message: "Logged out successfully" });
});

router.get("/user", (req, res) => {
  if (!activeUser) {
    return res.json({ success: true, data: null });
  }
  const { password: _, ...safeUser } = activeUser;
  res.json({ success: true, data: safeUser });
});

const classesForUser = (user) => {
  if (!user) return [];
  return classes
    .filter((c) => (user.classIds || []).includes(c.id))
    .map((c) => {
      const { joinCode, ...rest } = c;
      return user.role === "teacher" ? { ...rest, joinCode } : rest;
    });
};

const findUser = (userId) => users.find((u) => String(u.id) === String(userId));

router.get("/classes", (req, res) => {
  const user = findUser(req.query.userId || (activeUser ? activeUser.id : null));
  res.json({ success: true, data: classesForUser(user) });
});

router.post("/classes/join", (req, res) => {
  const { userId, code } = req.body;
  const user = findUser(userId);
  if (!user) {
    return res.status(401).json({ success: false, error: "Please sign in again." });
  }
  if (!code || !code.trim()) {
    return res.status(400).json({ success: false, error: "Enter a class code." });
  }

  const cls = classes.find((c) => c.joinCode.toLowerCase() === code.trim().toLowerCase());
  if (!cls) {
    return res.status(404).json({ success: false, error: "No class found with that code." });
  }
  if (user.classIds.includes(cls.id)) {
    return res.status(409).json({ success: false, error: `You are already in ${cls.teamName}.` });
  }

  user.classIds.push(cls.id);
  res.json({ success: true, data: classesForUser(user), joined: cls.teamName });
});

router.post("/classes", (req, res) => {
  const { userId, id, teamName, days, time } = req.body;
  const teacher = findUser(userId);
  if (!teacher || teacher.role !== "teacher") {
    return res.status(403).json({ success: false, error: "Only teachers can create a classroom." });
  }

  const classId = (id || "").toUpperCase().trim();
  if (!classId || !teamName || !teamName.trim()) {
    return res.status(400).json({ success: false, error: "Course code and subject name are required." });
  }
  if (classes.some((c) => c.id === classId)) {
    return res.status(409).json({ success: false, error: `A class with code ${classId} already exists.` });
  }

  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  classes.push({
    id: classId,
    teamName: teamName.trim(),
    days: (days || "").trim(),
    time: (time || "").trim(),
    joinCode: `${classId}-${suffix}`,
    teacherId: teacher.id,
  });
  teacher.classIds.push(classId);

  res.status(201).json({ success: true, data: classesForUser(teacher) });
});

router.get("/assignments", (req, res) => {
  res.json({ success: true, data: assignments });
});

router.post("/assignments", (req, res) => {
  const { subject, title, dueDate } = req.body;
  if (!subject || !title) {
    return res.status(400).json({ success: false, error: "Subject and title are required" });
  }

  const newAssignment = {
    id: Date.now(),
    subject,
    title,
    dueDate: dueDate || "Upcoming",
    status: "Pending",
    createdBy: activeUser ? activeUser.name : "Teacher",
  };

  assignments.unshift(newAssignment);
  res.status(201).json({ success: true, data: assignments });
});

router.get("/contacts", (req, res) => {
  const currentUserId = req.query.userId || (activeUser ? activeUser.id : 1);

  const userContacts = users
    .filter((u) => String(u.id) !== String(currentUserId))
    .map((u) => {
      const threadId = getThreadId(currentUserId, u.id);
      const thread = chatMessages[threadId] || [];
      const lastMsg = thread[thread.length - 1];
      return {
        id: u.id,
        name: u.name,
        role: u.role,
        detail: u.detail,
        avatar: u.avatar,
        status: "online",
        lastMessage: lastMsg ? lastMsg.text : "No messages yet",
        lastTime: lastMsg ? lastMsg.time : "",
      };
    });

  const groups = groupChats.map((g) => {
    const thread = chatMessages[g.id] || [];
    const lastMsg = thread[thread.length - 1];
    return {
      ...g,
      lastMessage: lastMsg ? `${lastMsg.senderName}: ${lastMsg.text}` : "No messages yet",
      lastTime: lastMsg ? lastMsg.time : "",
    };
  });

  res.json({ success: true, data: [...userContacts, ...groups] });
});

router.get("/messages", (req, res) => {
  const targetContactId = req.query.contactId || req.query.chatId || "2";
  const currentUserId = req.query.userId || (activeUser ? activeUser.id : 1);
  const threadId = getThreadId(currentUserId, targetContactId);
  const thread = chatMessages[threadId] || [];
  res.json({ success: true, data: thread, threadId });
});

router.post("/messages", (req, res) => {
  const targetContactId = req.body.contactId || req.body.chatId;
  const text = req.body.text;
  const currentUserId = req.body.userId || (activeUser ? activeUser.id : 1);

  if (!targetContactId || !text || !text.trim()) {
    return res.status(400).json({ success: false, error: "Target contact and message text are required" });
  }

  const sender =
    users.find((u) => String(u.id) === String(currentUserId)) ||
    activeUser ||
    users[0];

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const newMsg = {
    id: Date.now(),
    senderId: sender.id,
    senderName: sender.name,
    avatar: sender.avatar,
    role: sender.role,
    text: text.trim(),
    time: timeStr,
  };

  const threadId = getThreadId(sender.id, targetContactId);
  if (!chatMessages[threadId]) {
    chatMessages[threadId] = [];
  }
  chatMessages[threadId].push(newMsg);

  res.status(201).json({
    success: true,
    data: chatMessages[threadId],
    threadId,
  });
});

router.get("/calls", (req, res) => {
  res.json({ success: true, data: calls });
});

router.post("/calls", (req, res) => {
  const { title, time } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, error: "Call title is required" });
  }

  const newCall = {
    id: Date.now(),
    title,
    host: activeUser ? activeUser.name : "Teacher",
    time: time || "Scheduled soon",
    status: "Upcoming",
  };

  calls.unshift(newCall);
  res.status(201).json({ success: true, data: calls });
});

const resolveTeacher = (userId) => {
  const user = users.find((u) => String(u.id) === String(userId));
  return user && user.role === "teacher" ? user : null;
};

router.get("/classes/:classId/posts", (req, res) => {
  res.json({ success: true, data: classPosts[req.params.classId] || [] });
});

router.post("/classes/:classId/posts", (req, res) => {
  const { classId } = req.params;
  const { userId, type, text, title, dueDate, subject } = req.body;

  const teacher = resolveTeacher(userId);
  if (!teacher) {
    return res.status(403).json({ success: false, error: "Only teachers can post in a class" });
  }

  let post;
  if (type === "assignment") {
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: "Assignment title is required" });
    }
    post = {
      id: Date.now(),
      type: "assignment",
      authorId: teacher.id,
      authorName: teacher.name,
      avatar: teacher.avatar,
      title: title.trim(),
      dueDate: dueDate || "Upcoming",
      createdAt: new Date().toISOString(),
    };

    assignments.unshift({
      id: post.id,
      subject: subject || classId,
      title: post.title,
      dueDate: post.dueDate,
      status: "Pending",
      createdBy: teacher.name,
    });
  } else {
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: "Post text is required" });
    }
    post = {
      id: Date.now(),
      type: "announcement",
      authorId: teacher.id,
      authorName: teacher.name,
      avatar: teacher.avatar,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
  }

  if (!classPosts[classId]) classPosts[classId] = [];
  classPosts[classId].unshift(post);

  res.status(201).json({ success: true, data: classPosts[classId] });
});

router.get("/classes/:classId/files", (req, res) => {
  res.json({ success: true, data: classFiles[req.params.classId] || [] });
});

router.post("/classes/:classId/files", (req, res) => {
  const { classId } = req.params;
  const { userId, title, fileName } = req.body;

  const teacher = resolveTeacher(userId);
  if (!teacher) {
    return res.status(403).json({ success: false, error: "Only teachers can upload modules" });
  }
  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, error: "Module title is required" });
  }

  if (!classFiles[classId]) classFiles[classId] = [];
  classFiles[classId].push({
    id: Date.now(),
    title: title.trim(),
    fileName: fileName || "",
    uploadedBy: teacher.name,
  });

  res.status(201).json({ success: true, data: classFiles[classId] });
});

export default router;