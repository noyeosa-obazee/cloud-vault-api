import express from "express";
import itemRoutes from "./routes/items.js";
import db from "./db.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;

  console.log(`[${timestamp}] ${method} ${url}`);

  next();
};

app.use(requestLogger);

app.get("/api", (req, res) => {
  res.status(200).json({ message: "CloudVault API is running" });
});

app.get("/api/stats", (req, res) => {
  const counts = db
    .prepare("SELECT type, COUNT(*) AS count FROM items GROUP BY type")
    .all();
  const notesCount = counts.find((row) => row.type === "note")?.count ?? 0;
  const linksCount = counts.find((row) => row.type === "link")?.count ?? 0;
  res.json({ notesCount, linksCount });
});

app.use("/api/items", itemRoutes);

app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server is listening on port: ${PORT}`);
});
