import { Link, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ProductsListPage from "./pages/ProductsListPage";
import ProductPage from "./pages/ProductPage";

export default function App() {
  return (
    <div style={{ minHeight: "100vh", background: "#141414", color: "#eaeaea" }}>
      <div style={{ padding: 16, borderBottom: "1px solid #2a2a2a" }}>
        <nav style={{ display: "flex", gap: 14, justifyContent: "center" }}>
          <Link style={linkStyle} to="/">Главная</Link>
          <Link style={linkStyle} to="/products-list">Товары</Link>
          <a style={linkStyle} href="http://127.0.0.1:3001" target="_blank" rel="noreferrer">
            Backend
          </a>
        </nav>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: 24 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products-list" element={<ProductsListPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
        </Routes>
      </div>
    </div>
  );
}

const linkStyle: React.CSSProperties = {
  color: "#cfcfcf",
  textDecoration: "none",
};