const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());

const productsRoutes = require("./routes/products.routes");
app.use("/api/products", productsRoutes);

// ===== React build =====
const clientPath = path.join(__dirname, "../../shop-client/dist");

app.use(express.static(clientPath));

app.get("*", (req, res) => {
  if (!req.path.startsWith("/api")) {
    res.sendFile(path.join(clientPath, "index.html"));
  }
});

module.exports = app;