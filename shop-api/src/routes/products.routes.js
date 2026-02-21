const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { body, validationResult } = require("express-validator");

// ===== helper: единый SELECT под формат фронта/ТЗ =====
const PRODUCT_SELECT = `
  SELECT
    id,
    name AS title,
    description,
    price,
    NULL AS preview,
    0 AS commentsCount
  FROM products
`;

// ======================
// GET все товары
// ======================
router.get("/", (req, res) => {
  db.query(`${PRODUCT_SELECT} ORDER BY id DESC`, (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// ======================
// GET один товар
// ======================
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);

  db.query(`${PRODUCT_SELECT} WHERE id = ?`, [id], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "Product not found" });
    res.json(results[0]);
  });
});

// ======================
// POST создать товар (по ТЗ: вернуть созданный товар объектом)
// ======================
router.post(
  "/",
  body("name").isString().trim().isLength({ min: 1 }).withMessage("name is required"),
  body("price").isNumeric().withMessage("price must be a number"),
  body("description").optional().isString(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, price, description } = req.body;

    const sql = "INSERT INTO products (name, price, description) VALUES (?, ?, ?)";
    db.query(sql, [name, price, description ?? null], (err, result) => {
      if (err) return res.status(500).json({ error: "Insert failed" });

      db.query(`${PRODUCT_SELECT} WHERE id = ?`, [result.insertId], (err2, rows) => {
        if (err2) return res.status(500).json({ error: "Fetch failed" });
        res.status(201).json(rows[0]); // <-- важно: объект товара
      });
    });
  }
);

// ======================
// PUT обновить товар (возвращаем обновлённый объект)
// ======================
router.put(
  "/:id",
  body("name").isString().trim().isLength({ min: 1 }).withMessage("name is required"),
  body("price").isNumeric().withMessage("price must be a number"),
  body("description").optional().isString(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const id = Number(req.params.id);
    const { name, price, description } = req.body;

    const sql = "UPDATE products SET name=?, price=?, description=? WHERE id=?";
    db.query(sql, [name, price, description ?? null, id], (err, result) => {
      if (err) return res.status(500).json({ error: "Update failed" });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });

      db.query(`${PRODUCT_SELECT} WHERE id = ?`, [id], (err2, rows) => {
        if (err2) return res.status(500).json({ error: "Fetch failed" });
        res.json(rows[0]);
      });
    });
  }
);

// ======================
// DELETE удалить товар (+ чистим связи похожих)
// ======================
router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);

  db.query(
    "DELETE FROM related_products WHERE product_id = ? OR related_product_id = ?",
    [id, id],
    (err) => {
      if (err) return res.status(500).json({ error: "Delete relations failed" });

      db.query("DELETE FROM products WHERE id=?", [id], (err2, result) => {
        if (err2) return res.status(500).json({ error: "Delete failed" });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
        res.json({ message: "Product deleted" });
      });
    }
  );
});

// =======================================================
// ================= Похожие товары =======================
// =======================================================

// GET похожие товары для товара
router.get("/:id/related", (req, res) => {
  const id = Number(req.params.id);

  const sql = `
    SELECT p.id, p.name AS title, p.description, p.price
    FROM related_products rp
    JOIN products p ON rp.related_product_id = p.id
    WHERE rp.product_id = ?
  `;

  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// POST добавить связи (массив объектов {product_id, related_product_id})
router.post(
  "/related",
  body().isArray({ min: 1 }).withMessage("Body must be a non-empty array"),
  body("*.product_id").isInt({ min: 1 }).withMessage("product_id must be int"),
  body("*.related_product_id").isInt({ min: 1 }).withMessage("related_product_id must be int"),
  body().custom((arr) => {
    for (const r of arr) {
      if (r.product_id === r.related_product_id) {
        throw new Error("product_id and related_product_id must be different");
      }
    }
    return true;
  }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const relations = req.body;
    const values = relations.map((r) => [r.product_id, r.related_product_id]);

    const sql = "INSERT IGNORE INTO related_products (product_id, related_product_id) VALUES ?";
    db.query(sql, [values], (err) => {
      if (err) return res.status(500).json({ error: "Insert failed" });
      res.status(201).json({ message: "Relations added" });
    });
  }
);

// DELETE удалить все связи для списка id товаров: [1,2,3]
router.delete(
  "/related",
  body().isArray({ min: 1 }).withMessage("Body must be a non-empty array"),
  body("*").isInt({ min: 1 }).withMessage("Each id must be int"),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const ids = req.body;

    const sql = `
      DELETE FROM related_products
      WHERE product_id IN (?) OR related_product_id IN (?)
    `;

    db.query(sql, [ids, ids], (err) => {
      if (err) return res.status(500).json({ error: "Delete failed" });
      res.json({ message: "Relations deleted" });
    });
  }
);

module.exports = router;