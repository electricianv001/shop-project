import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "../api/products";
import { normalizeImgSrc } from "../api/http";

export default function ProductsListPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [q, setQ] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        setLoading(true);
        const data = await getProducts();
        setItems(data);
      } catch {
        setErr("Не удалось загрузить список товаров.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;

    return items.filter((p) => {
      const titleOk = !qq || (p.title || "").toLowerCase().includes(qq);
      const price = Number(p.price) || 0;
      const minOk = min === null || price >= min;
      const maxOk = max === null || price <= max;
      return titleOk && minOk && maxOk;
    });
  }, [items, q, minPrice, maxPrice]);

  return (
    <div style={card}>
      <h2 style={{ marginTop: 0 }}>Список товаров ({items.length})</h2>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        <input style={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по названию" />
        <input style={inp} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Цена от" />
        <input style={inp} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Цена до" />
      </div>

      {loading && <p>Загрузка...</p>}
      {err && <p style={{ color: "#ff7b7b" }}>{err}</p>}

      {!loading && !err && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
          {filtered.map((p) => {
            const img = normalizeImgSrc(p.preview ?? null);

            return (
              <div key={p.id} style={itemCard}>
                <Link to={`/products/${p.id}`} style={{ textDecoration: "none", color: "#eee" }}>
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>{p.title}</div>

                  <img
                    src={img}
                    alt={p.title}
                    style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 12, background: "#2b2b2b" }}
                    onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/images/placeholder.png")}
                  />
                </Link>

                <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", color: "#cfcfcf" }}>
                  <span>${Number(p.price).toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const card: React.CSSProperties = {
  background: "#1b1b1b",
  border: "1px solid #2a2a2a",
  borderRadius: 14,
  padding: 24,
};

const itemCard: React.CSSProperties = {
  background: "#171717",
  border: "1px solid #2a2a2a",
  borderRadius: 14,
  padding: 12,
};

const inp: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #333",
  background: "#121212",
  color: "#eee",
};