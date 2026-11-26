import express from "express";
import cors from "cors";
import apiRoutes from "./routes/api.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API health route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "MS Teams Classroom Backend is running" });
});

// Mount API routes
app.use("/api", apiRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
