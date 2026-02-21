const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

let products = [
  {
    id: 1,
    title: "Mock Product 1",
    price: 29.99,
    description: "Mock product for local development",
  },
  {
    id: 2,
    title: "Mock Product 2",
    price: 8.5,
    description: "Second mock product",
  },
];

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = products.find(p => p.id === id);
  if (!product) return res.status(404).json({ message: "Not found" });
  res.json(product);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`API running on http://127.0.0.1:${PORT}`);
});