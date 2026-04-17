import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { generateMockIntelligence, startIntelGenerator } from "./services/intelligenceService.js";
import { getIntelHistory } from "./db.js";

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" }
});

app.get("/api/intelligence", (req, res) => {
  try {
    const data = generateMockIntelligence();
    res.json(data);
  } catch (error) {
    console.error("Error generating intelligence:", error);
    res.status(500).json({ error: "Failed to generate intelligence data" });
  }
});

app.get("/api/history", (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const history = getIntelHistory(limit);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

io.on('connection', (socket) => {
  console.log('[Socket] Client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('[Socket] Client disconnected:', socket.id);
  });
});

// Start the background intelligence stream
startIntelGenerator(io);

httpServer.listen(port, () => {
  console.log(`[Server] GeoMarket Pulse API running on http://localhost:${port}`);
});
