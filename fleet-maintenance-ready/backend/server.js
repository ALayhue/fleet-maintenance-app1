import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { initDb } from "./sqlite.js";
import api from "./src/api.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const isDev = process.env.NODE_ENV !== "production";

app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan(isDev ? "dev" : "combined"));

if (isDev) {
  app.use(cors({ origin: "*" }));
}

// Initialize DB and tables
const db = initDb();

// API routes
app.use("/api", api(db));

// Serve frontend
const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));
app.get("*", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`✅ Fleet Maintenance server running on port ${port}`);
});
