import express from "express";
import itemRoutes from "./routes/items.js";
import { items } from "./data.js";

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
  const notesCount = items.filter((item) => item.type === "note").length;
  const linksCount = items.filter((item) => item.type === "link").length;
  res.json({ notesCount, linksCount });
});

app.use("/api/items", itemRoutes);

app.listen(PORT, () => {
  console.log(`Server is listening on port: ${PORT}`);
});
