import { Router } from "express";
import db from "../db.js";

const router = Router();

const parsePositiveInteger = (value, defaultValue) => {
  if (value === undefined) {
    return defaultValue;
  }

  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
};

router.get("/", (req, res) => {
  const { type, search, sort } = req.query;
  const page = parsePositiveInteger(req.query.page, 1);
  const limit = parsePositiveInteger(req.query.limit, 10);

  if (page === null) {
    return res.status(400).json({ error: "Page must be a positive integer" });
  }

  if (limit === null) {
    return res.status(400).json({ error: "Limit must be a positive integer" });
  }

  if (type !== undefined && typeof type !== "string") {
    return res.status(400).json({ error: "Type must be a single value" });
  }

  if (search !== undefined && typeof search !== "string") {
    return res.status(400).json({ error: "Search must be a single value" });
  }

  if (
    sort !== undefined &&
    (typeof sort !== "string" || (sort !== "newest" && sort !== "oldest"))
  ) {
    return res
      .status(400)
      .json({ error: "Sort must be either 'newest' or 'oldest'" });
  }

  const offset = (page - 1) * limit;
  if (!Number.isSafeInteger(offset)) {
    return res
      .status(400)
      .json({ error: "Page and limit result in an invalid offset" });
  }

  const conditions = [];
  const parameters = [];

  if (type) {
    conditions.push("type = ?");
    parameters.push(type);
  }

  if (search !== undefined) {
    conditions.push("title LIKE ?");
    parameters.push(`%${search}%`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";
  const orderClause =
    sort === "newest"
      ? "ORDER BY created_at DESC, id DESC"
      : sort === "oldest"
        ? "ORDER BY created_at ASC, id ASC"
        : "ORDER BY id ASC";
  const total = db
    .prepare(`SELECT COUNT(*) AS total FROM items ${whereClause}`)
    .get(...parameters).total;
  const items = db
    .prepare(
      `SELECT id, title, type, content, created_at FROM items ${whereClause} ${orderClause} LIMIT ? OFFSET ?`,
    )
    .all(...parameters, limit, offset);

  return res.status(200).json({ page, limit, total, items });
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = Number.isSafeInteger(id)
    ? db
        .prepare(
          "SELECT id, title, type, content, created_at FROM items WHERE id = ?",
        )
        .get(id)
    : undefined;

  if (!item) {
    return res.status(404).json({ error: "Item not found" });
  }

  return res.status(200).json(item);
});

router.post("/", (req, res) => {
  const { title, type, content } = req.body;
  if (!title || !type || !content) {
    return res
      .status(400)
      .json({ error: "Title, type, and content are required" });
  }

  if (title.length >= 100) {
    return res
      .status(400)
      .json({ error: "Title must not exceed 100 characters" });
  }

  if (type !== "note" && type !== "link") {
    return res
      .status(400)
      .json({ error: "Type must be either 'note' or 'link'" });
  }

  if (type === "link") {
    if (!content.startsWith("http://") && !content.startsWith("https://")) {
      return res
        .status(400)
        .json({ error: "Link must start with http:// or https://" });
    }
  }

  const result = db
    .prepare(
      "INSERT INTO items (title, type, content, created_at) VALUES (?, ?, ?, datetime('now'))",
    )
    .run(title, type, content);
  const newItem = db
    .prepare(
      "SELECT id, title, type, content, created_at FROM items WHERE id = ?",
    )
    .get(result.lastInsertRowid);
  return res.status(201).json(newItem);
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id)) {
    return res.status(404).json({ error: "Item not found" });
  }

  const { title, type, content } = req.body;
  if (!title || !type || !content) {
    return res
      .status(400)
      .json({ error: "Title, type, and content are required" });
  }

  if (title.length >= 100) {
    return res
      .status(400)
      .json({ error: "Title must not exceed 100 characters" });
  }

  if (type !== "note" && type !== "link") {
    return res
      .status(400)
      .json({ error: "Type must be either 'note' or 'link'" });
  }

  if (type === "link") {
    if (!content.startsWith("http://") && !content.startsWith("https://")) {
      return res
        .status(400)
        .json({ error: "Link must start with http:// or https://" });
    }
  }

  const result = db
    .prepare("UPDATE items SET title = ?, type = ?, content = ? WHERE id = ?")
    .run(title, type, content, id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Item not found" });
  }

  const updatedItem = db
    .prepare(
      "SELECT id, title, type, content, created_at FROM items WHERE id = ?",
    )
    .get(id);
  return res.status(200).json(updatedItem);
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id)) {
    return res.status(404).json({ error: "Item not found" });
  }

  const result = db.prepare("DELETE FROM items WHERE id = ?").run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Item not found" });
  }

  return res.status(200).json({ message: "Item deleted successfully" });
});

export default router;
