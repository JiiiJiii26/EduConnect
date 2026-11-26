import { Router } from "express";
import {
  users,
  activeUser,
  setActiveUser,
  groupChats,
  getThreadId,
  chatMessages,
  categories,
  assignments,
  calls,
} from "../data/mockData.js";

const router = Router();

// POST /api/login
router.post("/login", (req, res) => {
  const { email, password, role } = req.body;

  // Support direct role login (quick demo) or email/password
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

// POST /api/logout
router.post("/logout", (req, res) => {
  setActiveUser(null);
  res.json({ success: true, message: "Logged out successfully" });
});

// GET /api/user - current user profile
router.get("/user", (req, res) => {
  if (!activeUser) {
    return res.json({ success: true, data: null });
  }
  const { password: _, ...safeUser } = activeUser;
  res.json({ success: true, data: safeUser });
});

// GET /api/classes - list all categories and classes
router.get("/classes", (req, res) => {
  res.json({ success: true, data: categories });
});

// POST /api/classes - add a class to a category (Teacher action)
router.post("/classes", (req, res) => {
  const { category, team } = req.body;
  if (!category || !team || !team.id || !team.teamName) {
    return res.status(400).json({ success: false, error: "Missing required fields" });
  }

  const existingCat = categories.find((c) => c.category.toLowerCase() === category.toLowerCase());
  if (existingCat) {
    existingCat.teams.push(team);
  } else {
    categories.push({
      category,
      teams: [team],
    });
  }

  res.status(201).json({ success: true, data: categories });
});

// GET /api/assignments
router.get("/assignments", (req, res) => {
  res.json({ success: true, data: assignments });
});

// POST /api/assignments - create a new assignment (Teacher action)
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

// GET /api/contacts - list chat contacts tailored for the active user
router.get("/contacts", (req, res) => {
  const currentUserId = req.query.userId || (activeUser ? activeUser.id : 1);

  // Return all registered users except the current user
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

  // Append class group chats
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

// GET /api/messages - get messages for a conversation between user and contact
router.get("/messages", (req, res) => {
  const targetContactId = req.query.contactId || req.query.chatId || "2";
  const currentUserId = req.query.userId || (activeUser ? activeUser.id : 1);
  const threadId = getThreadId(currentUserId, targetContactId);
  const thread = chatMessages[threadId] || [];
  res.json({ success: true, data: thread, threadId });
});

// POST /api/messages - send a message to a person or group
router.post("/messages", (req, res) => {
  const targetContactId = req.body.contactId || req.body.chatId;
  const text = req.body.text;
  const currentUserId = req.body.userId || (activeUser ? activeUser.id : 1);

  if (!targetContactId || !text || !text.trim()) {
    return res.status(400).json({ success: false, error: "Target contact and message text are required" });
  }

  // Resolve sender user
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

// GET /api/calls
router.get("/calls", (req, res) => {
  res.json({ success: true, data: calls });
});

// POST /api/calls - schedule a call (Teacher action)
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

export default router;
