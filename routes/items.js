import { Router } from "express";
import { items } from "../data.js";

const router = Router();

router.get("/", (req, res) => {
  if (req.query.type) {
    const filteredItems = items.filter((item) => item.type === req.query.type);
    return res.status(200).json(filteredItems);
  }
  return res.status(200).json(items);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = items.find((item) => item.id === id);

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

  const newItem = {
    id: items.length + 1,
    title,
    type,
    content,
  };
  items.push(newItem);
  return res.status(201).json(newItem);
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const itemIndex = items.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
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

  items[itemIndex] = { ...items[itemIndex], title, type, content };
  return res.status(200).json(items[itemIndex]);
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const itemIndex = items.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
    return res.status(404).json({ error: "Item not found" });
  }

  items.splice(itemIndex, 1);
  return res.status(200).json({ message: "Item deleted successfully" });
});

export default router;
