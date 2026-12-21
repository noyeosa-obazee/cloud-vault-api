import express from "express";
import itemRoutes from "./routes/itemRoutes.js";
import { items } from "./data.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
