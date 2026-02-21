import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "../api/products";

export default function HomePage() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        setLoading(true);
        const data = await getProducts();
        setItems(data);
      } catch {
        setErr("Не удалось загрузить товары.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const total = useMemo(() => {
    return items.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
  }, [items]);

  return (
    <div style={card}>
      <h1 style={{ textAlign: "center", marginTop: 0 }}>Shop.Client</h1>

      {loading && <p style={{ textAlign: "center" }}>Загрузка...</p>}
      {err && <p style={{ textAlign: "center", color: "#ff7b7b" }}>{err}</p>}

      {!loading && !err && (
        <p style={{ textAlign: "center" }}>
          В базе данных находится <b>{items.length}</b> товаров общей стоимостью{" "}
          <b>${total.toFixed(2)}</b>.
        </p>
      )}

      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 16 }}>
        <Link to="/products-list" style={btn}>Перейти к списку товаров</Link>
        <a href="http://127.0.0.1:3001/admin" target="_blank" rel="noreferrer" style={btn}>
          Перейти в админку
        </a>
      </div>
    </div>
  );
}

const card: React.CSSProperties = {
  background: "#1b1b1b",
  border: "1px solid #2a2a2a",
  borderRadius: 14,
  padding: 24,
};

const btn: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 10,
  border: "1px solid #333",
  background: "#222",
  color: "#eee",
  textDecoration: "none",
};