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

export default router;
