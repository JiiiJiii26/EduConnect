export const users = [
  {
    id: 1,
    email: "student@teams.edu",
    password: "student123",
    name: "John Dela Cruz",
    role: "student",
    detail: "Student · Grade 12 TVL E",
    avatar: "JD",
  },
  {
    id: 2,
    email: "teacher@teams.edu",
    password: "teacher123",
    name: "Prof. Maria Santos",
    role: "teacher",
    detail: "Faculty · English Dept",
    avatar: "MS",
  },
  {
    id: 3,
    email: "reyes@teams.edu",
    password: "teacher123",
    name: "Mr. Reyes",
    role: "teacher",
    detail: "Faculty · Science Dept",
    avatar: "MR",
  },
  {
    id: 4,
    email: "sophia@teams.edu",
    password: "student123",
    name: "Sophia Mendoza",
    role: "student",
    detail: "Student · Grade 12 TVL E",
    avatar: "SM",
  },
  {
    id: 5,
    email: "mark@teams.edu",
    password: "student123",
    name: "Mark Bautista",
    role: "student",
    detail: "Student · Grade 12 TVL E",
    avatar: "MB",
  },
];

export let activeUser = users[0];

export const setActiveUser = (user) => {
  activeUser = user;
};

// Group chat channels
export const groupChats = [
  {
    id: "group-tvl",
    name: "Grade 12 TVL - E (Class Group)",
    role: "group",
    detail: "32 class members",
    avatar: "TV",
    status: "group",
  },
];

// Helper to determine shared thread ID
export const getThreadId = (userAId, contactId) => {
  if (String(contactId).startsWith("group-")) {
    return String(contactId);
  }
  const idA = Number(userAId);
  const idB = Number(contactId);
  if (isNaN(idA) || isNaN(idB)) {
    return `dm-${userAId}-${contactId}`;
  }
  const [minId, maxId] = [idA, idB].sort((a, b) => a - b);
  return `dm-${minId}-${maxId}`;
};

// Shared conversation store (keyed by thread ID)
export const chatMessages = {
  // Shared thread between John Dela Cruz (1) and Prof. Maria Santos (2)
  "dm-1-2": [
    {
      id: 101,
      senderId: 2,
      senderName: "Prof. Maria Santos",
      avatar: "MS",
      role: "teacher",
      text: "Hi John, don't forget your English draft is due this Friday at 11:59 PM.",
      time: "Yesterday, 3:15 PM",
    },
    {
      id: 102,
      senderId: 1,
      senderName: "John Dela Cruz",
      avatar: "JD",
      role: "student",
      text: "Good afternoon ma'am! I have finished the outline and working on the conclusion now.",
      time: "Yesterday, 3:20 PM",
    },
    {
      id: 103,
      senderId: 2,
      senderName: "Prof. Maria Santos",
      avatar: "MS",
      role: "teacher",
      text: "Sounds great, feel free to send it over if you want initial feedback.",
      time: "Yesterday, 3:22 PM",
    },
  ],

  // Shared thread between John Dela Cruz (1) and Mr. Reyes (3)
  "dm-1-3": [
    {
      id: 201,
      senderId: 3,
      senderName: "Mr. Reyes",
      avatar: "MR",
      role: "teacher",
      text: "Hello! Remember to bring safety glasses for our lab exercise tomorrow.",
      time: "11:30 AM",
    },
    {
      id: 202,
      senderId: 1,
      senderName: "John Dela Cruz",
      avatar: "JD",
      role: "student",
      text: "Understood sir. Will we be working in pairs or individually?",
      time: "11:40 AM",
    },
    {
      id: 203,
      senderId: 3,
      senderName: "Mr. Reyes",
      avatar: "MR",
      role: "teacher",
      text: "Lab session starts promptly at 8:30 AM tomorrow. We will be in pairs.",
      time: "11:45 AM",
    },
  ],

  // Shared thread between John Dela Cruz (1) and Sophia Mendoza (4)
  "dm-1-4": [
    {
      id: 301,
      senderId: 4,
      senderName: "Sophia Mendoza",
      avatar: "SM",
      role: "student",
      text: "Hey John, did Mr. Reyes upload the lab activity guidelines yet?",
      time: "10:10 AM",
    },
    {
      id: 302,
      senderId: 1,
      senderName: "John Dela Cruz",
      avatar: "JD",
      role: "student",
      text: "Yes, check the Assignments tab under Thermodynamics.",
      time: "10:12 AM",
    },
    {
      id: 303,
      senderId: 4,
      senderName: "Sophia Mendoza",
      avatar: "SM",
      role: "student",
      text: "Got it, thanks!",
      time: "10:14 AM",
    },
  ],

  // Shared thread between John Dela Cruz (1) and Mark Bautista (5)
  "dm-1-5": [
    {
      id: 401,
      senderId: 5,
      senderName: "Mark Bautista",
      avatar: "MB",
      role: "student",
      text: "Are we doing the group project together?",
      time: "Yesterday, 4:00 PM",
    },
  ],

  // Group thread
  "group-tvl": [
    {
      id: 501,
      senderId: 2,
      senderName: "Prof. Maria Santos",
      avatar: "MS",
      role: "teacher",
      text: "Welcome to Grade 12 TVL class chat! Please keep conversations respectful and school-related.",
      time: "Nov 24, 8:00 AM",
    },
    {
      id: 502,
      senderId: 3,
      senderName: "Mr. Reyes",
      avatar: "MR",
      role: "teacher",
      text: "Lab session starts promptly at 8:30 AM tomorrow.",
      time: "Nov 25, 2:10 PM",
    },
    {
      id: 503,
      senderId: 5,
      senderName: "Mark Bautista",
      avatar: "MB",
      role: "student",
      text: "Noted sir!",
      time: "Nov 25, 2:15 PM",
    },
  ],
};

// Legacy categories for Team dashboard
export const categories = [
  {
    category: "Morning classes",
    teams: [
      { id: "ENG", teamName: "English", time: "7:30AM - 8:30AM", tone: "light" },
      { id: "SCI", teamName: "Science", time: "8:30AM - 9:30AM", tone: "dark" },
    ],
  },
  {
    category: "Late morning classes",
    teams: [
      { id: "FIL", teamName: "Filipino", time: "", tone: "light" },
      { id: "AP", teamName: "Araling Panlipunan", time: "8:30AM - 10:30AM", tone: "dark" },
    ],
  },
];

export const assignments = [
  {
    id: 1,
    subject: "English",
    title: "Essay: Modern Communication Tools",
    dueDate: "Nov 28, 2026 - 11:59 PM",
    status: "Pending",
    createdBy: "Prof. Maria Santos",
  },
  {
    id: 2,
    subject: "Science",
    title: "Lab Report 3: Thermodynamics",
    dueDate: "Nov 30, 2026 - 5:00 PM",
    status: "In Progress",
    createdBy: "Mr. Reyes",
  },
  {
    id: 3,
    subject: "Araling Panlipunan",
    title: "Chapter 5 Case Study",
    dueDate: "Dec 02, 2026 - 11:59 PM",
    status: "Completed",
    createdBy: "Mr. Santos",
  },
];

export const calls = [
  {
    id: 1,
    title: "Science Review Session",
    host: "Mr. Reyes",
    time: "Tomorrow, 2:00 PM - 3:00 PM",
    status: "Scheduled",
  },
  {
    id: 2,
    title: "TVL Project Consultation",
    host: "Prof. Maria Santos",
    time: "Friday, 4:00 PM - 5:00 PM",
    status: "Upcoming",
  },
];
