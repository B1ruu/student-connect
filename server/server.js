import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { connectDB, isDatabaseConnected } from "./config/db.js";
import projectRoutes from "./routes/projectRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(isDatabaseConnected() ? 200 : 503).json({
    status: isDatabaseConnected() ? "ok" : "degraded",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api", (req, res, next) => {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message: "MongoDB is not connected. Start MongoDB and configure MONGODB_URI.",
    });
  }
  next();
});

app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);

app.use((error, _req, res, _next) => {
  void _next;
  console.error(error);
  res.status(500).json({ message: "Unexpected server error." });
});

async function startServer() {
  try {
    await connectDB();
    console.log("MongoDB connected");
  } catch (error) {
    console.error(`MongoDB unavailable: ${error.message}`);
    console.error("The server will stay online, but data routes require MongoDB.");
  }

  app.listen(port, () => {
    console.log(`StudentConnect API listening on http://localhost:${port}`);
  });
}

startServer();

export default app;
