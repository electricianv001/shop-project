const express = require("express");
const cors = require("cors");
const { body, validationResult } = require("express-validator");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, "db.json");

function readDB() {
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
}
function writeDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

function withCommentsCount(db, product) {
  const commentsCount = db.comments.filter((c) => c.productId === product.id).length;
  return { ...product, commentsCount };
}

app.get("/api/products", (req, res) => {
  const db = readDB();
  const items = db.products.map((p) => withCommentsCount(db, p));
  res.json(items);
});

app.get("/api/products/:id", (req, res) => {
  const db = readDB();
  const id = Number(req.params.id);
  const product = db.products.find((p) => p.id === id);
  if (!product) return res.status(404).json({ message: "Not found" });

  const images = db.productImages
    .filter((img) => img.productId === id)
    .map((img) => ({ id: img.id, url: img.url }));

  const comments = db.comments
    .filter((c) => c.productId === id)
    .map((c) => ({ id: c.id, title: c.title, email: c.email, text: c.text }));

  const similarIds = db.similarLinks
    .filter((s) => s.aId === id || s.bId === id)
    .map((s) => (s.aId === id ? s.bId : s.aId));

  const similar = db.products
    .filter((p) => similarIds.includes(p.id))
    .map((p) => ({ id: p.id, title: p.title, description: p.description, price: p.price }));

  res.json({
    ...withCommentsCount(db, product),
    images,
    comments,
    similar
  });
});

app.post(
  "/api/products",
  [
    body("title").isString().isLength({ min: 1 }),
    body("description").isString().isLength({ min: 1 }),
    body("price").isFloat({ min: 0 }),
    body("preview").optional({ nullable: true }).isString()
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const db = readDB();
    const nextId = Math.max(0, ...db.products.map((p) => p.id)) + 1;

    const created = {
      id: nextId,
      title: req.body.title,
      description: req.body.description,
      price: Number(req.body.price),
      preview: req.body.preview ?? null
    };

    db.products.push(created);
    writeDB(db);

    // ВАЖНО по ТЗ: вернуть созданный товар
    res.status(201).json(withCommentsCount(db, created));
  }
);

app.put(
  "/api/products/:id",
  [
    body("title").optional().isString().isLength({ min: 1 }),
    body("description").optional().isString().isLength({ min: 1 }),
    body("price").optional().isFloat({ min: 0 }),
    body("preview").optional({ nullable: true }).isString()
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const db = readDB();
    const id = Number(req.params.id);
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ message: "Not found" });

    db.products[idx] = {
      ...db.products[idx],
      ...req.body,
      price: req.body.price !== undefined ? Number(req.body.price) : db.products[idx].price
    };
    writeDB(db);
    res.json(withCommentsCount(db, db.products[idx]));
  }
);

app.delete("/api/products/:id", (req, res) => {
  const db = readDB();
  const id = Number(req.params.id);

  // удаляем связи похожих
  db.similarLinks = db.similarLinks.filter((s) => s.aId !== id && s.bId !== id);
  // удаляем картинки и комменты
  db.productImages = db.productImages.filter((img) => img.productId !== id);
  db.comments = db.comments.filter((c) => c.productId !== id);
  // удаляем сам товар
  db.products = db.products.filter((p) => p.id !== id);

  writeDB(db);
  res.json({ ok: true });
});

app.post(
  "/api/comments",
  [
    body("productId").isInt({ min: 1 }),
    body("title").isString().isLength({ min: 1 }),
    body("email").isString().isLength({ min: 3 }),
    body("text").isString().isLength({ min: 1 })
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const db = readDB();
    const nextId = Math.max(0, ...db.comments.map((c) => c.id)) + 1;
    const created = {
      id: nextId,
      productId: Number(req.body.productId),
      title: req.body.title,
      email: req.body.email,
      text: req.body.text
    };
    db.comments.push(created);
    writeDB(db);
    res.status(201).json(created);
  }
);

app.listen(3000, () => {
  console.log("✅ Mock API running on http://localhost:3000");
  console.log("Try /api/health or /api/products");
});