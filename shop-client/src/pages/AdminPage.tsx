import { useEffect, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
  type Product,
} from "../api/products";
import { normalizeImgSrc } from "../api/http";
import { Link } from "react-router-dom";

export default function AdminPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // create form
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [preview, setPreview] = useState("");

  // edit
  const [editing, setEditing] = useState<Product | null>(null);
  const [eTitle, setETitle] = useState("");
  const [eDesc, setEDesc] = useState("");
  const [ePrice, setEPrice] = useState("");
  const [ePreview, setEPreview] = useState("");

  async function reload() {
    try {
      setErr("");
      setLoading(true);
      const data = await getProducts();
      setItems(data);
    } catch {
      setErr("Не удалось загрузить данные админки.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  async function onCreate() {
    if (!title.trim() || !desc.trim() || !price.trim()) return;
    await createProduct({
      title: title.trim(),
      description: desc.trim(),
      price: Number(price),
      preview: preview.trim() || "/images/placeholder.png",
    });
    setTitle("");
    setDesc("");
    setPrice("");
    setPreview("");
    await reload();
  }

  function startEdit(p: Product) {
    setEditing(p);
    setETitle(p.title ?? "");
    setEDesc(p.description ?? "");
    setEPrice(String(p.price ?? ""));
    setEPreview(p.preview ?? "");
  }

  async function saveEdit() {
    if (!editing) return;
    await updateProduct(editing.id, {
      title: eTitle.trim(),
      description: eDesc.trim(),
      price: Number(ePrice),
      preview: ePreview.trim(),
    });
    setEditing(null);
    await reload();
  }

  async function onDelete(id: number) {
    await deleteProduct(id);
    await reload();
  }

  return (
    <div style={card}>
      <h2 style={{ marginTop: 0 }}>Админка (React)</h2>

      {loading && <p>Загрузка...</p>}
      {err && <p style={{ color: "#ff7b7b" }}>{err}</p>}

      <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
        <div style={{ fontWeight: 700 }}>Создать товар</div>
        <input style={inp} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название" />
        <input style={inp} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Описание" />
        <input style={inp} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Цена" />
        <input style={inp} value={preview} onChange={(e) => setPreview(e.target.value)} placeholder="preview (например /images/iphone-se.jpg)" />
        <button style={btn} onClick={onCreate}>Save changes</button>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {items.map((p) => (
          <div key={p.id} style={itemCard}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <img
                src={normalizeImgSrc(p.preview)}
                alt={p.title}
                style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover", background: "#2b2b2b" }}
                onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/images/placeholder.png")}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>
                  <Link to={`/products/${p.id}`} style={{ color: "#eee", textDecoration: "none" }}>
                    {p.title}
                  </Link>
                </div>
                <div style={{ color: "#cfcfcf" }}>${Number(p.price).toFixed(2)}</div>
              </div>
              <button style={btn} onClick={() => startEdit(p)}>Edit</button>
              <button style={btnDanger} onClick={() => onDelete(p.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div style={modalBack} onClick={() => setEditing(null)}>
          <div style={modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Редактирование товара #{editing.id}</h3>
            <input style={inp} value={eTitle} onChange={(e) => setETitle(e.target.value)} />
            <input style={inp} value={eDesc} onChange={(e) => setEDesc(e.target.value)} />
            <input style={inp} value={ePrice} onChange={(e) => setEPrice(e.target.value)} />
            <input style={inp} value={ePreview} onChange={(e) => setEPreview(e.target.value)} />
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <button style={btn} onClick={saveEdit}>Save</button>
              <button style={btn} onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </div>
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

const btn: React.CSSProperties = {
  padding: "8px 12px",
  borderRadius: 10,
  border: "1px solid #333",
  background: "#222",
  color: "#eee",
  cursor: "pointer",
};

const btnDanger: React.CSSProperties = {
  ...btn,
  border: "1px solid #5a2a2a",
  background: "#2a1212",
};

const modalBack: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.6)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
};

const modal: React.CSSProperties = {
  width: "min(760px, 100%)",
  background: "#1b1b1b",
  border: "1px solid #333",
  borderRadius: 12,
  padding: 14,
  display: "grid",
  gap: 10,
};