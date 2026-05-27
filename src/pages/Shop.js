// src/pages/Shop.js
import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import ProductCard from "../components/ProductCard";
import { SlidersHorizontal, X } from "lucide-react";
import "./Shop.css";

const CATEGORIES = [
  "Todas",
  "Agendas",
  "Cartões SUS",
  "Cadernetas de Saúde",
  "Painéis de Festa",
  "Etiquetas",
  "Convites",
  "Planejadores",
  "Kits Completos",
];

const SORT_OPTIONS = [
  { value: "createdAt_desc", label: "Mais recentes" },
  { value: "price_asc", label: "Menor preço" },
  { value: "price_desc", label: "Maior preço" },
  { value: "name_asc", label: "A-Z" },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("createdAt_desc");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const searchQuery = searchParams.get("q") || "";
  const activeCategory = searchParams.get("cat") || "Todas";

  useEffect(() => {
    fetchProducts();
  }, [activeCategory, sort]);

  async function fetchProducts() {
    setLoading(true);
    try {
      let q;
      const [sortField, sortDir] = sort.split("_");

      if (activeCategory && activeCategory !== "Todas") {
        q = query(
          collection(db, "products"),
          where("category", "==", activeCategory),
          orderBy(sortField, sortDir)
        );
      } else {
        q = query(collection(db, "products"), orderBy(sortField, sortDir));
      }

      const snap = await getDocs(q);
      let data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // Client-side search filter
      if (searchQuery) {
        const q_lower = searchQuery.toLowerCase();
        data = data.filter(
          (p) =>
            p.name?.toLowerCase().includes(q_lower) ||
            p.description?.toLowerCase().includes(q_lower) ||
            p.tags?.some((t) => t.toLowerCase().includes(q_lower))
        );
      }

      setProducts(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  function setCategory(cat) {
    const params = new URLSearchParams(searchParams);
    if (cat === "Todas") params.delete("cat");
    else params.set("cat", cat);
    params.delete("q");
    setSearchParams(params);
  }

  return (
    <div className="shop-page">
      <div className="shop-header">
        <div className="container">
          <h1 className="shop-title">
            {searchQuery ? `Resultados para "${searchQuery}"` : activeCategory === "Todas" ? "Nossa Loja" : activeCategory}
          </h1>
          <p className="shop-subtitle">
            {loading ? "Carregando..." : `${products.length} produto${products.length !== 1 ? "s" : ""} encontrado${products.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      <div className="shop-body container">
        {/* Sidebar */}
        <aside className={`shop-sidebar ${filtersOpen ? "open" : ""}`}>
          <div className="sidebar-header">
            <h3>Filtros</h3>
            <button className="sidebar-close" onClick={() => setFiltersOpen(false)}><X size={18} /></button>
          </div>

          <div className="filter-group">
            <h4 className="filter-label">Categorias</h4>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-btn ${activeCategory === cat || (cat === "Todas" && !activeCategory) ? "active" : ""}`}
                onClick={() => { setCategory(cat); setFiltersOpen(false); }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="filter-group">
            <h4 className="filter-label">Ordenar por</h4>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={`filter-btn ${sort === opt.value ? "active" : ""}`}
                onClick={() => setSort(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main */}
        <main className="shop-main">
          {/* Mobile filter toggle */}
          <div className="shop-toolbar">
            <button className="btn-filters-mobile" onClick={() => setFiltersOpen(true)}>
              <SlidersHorizontal size={16} /> Filtros
            </button>
            <div className="active-filters">
              {activeCategory && activeCategory !== "Todas" && (
                <span className="active-filter-tag">
                  {activeCategory} <button onClick={() => setCategory("Todas")}><X size={12} /></button>
                </span>
              )}
              {searchQuery && (
                <span className="active-filter-tag">
                  Busca: "{searchQuery}" <button onClick={() => setSearchParams({})}><X size={12} /></button>
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="product-skeleton">
                  <div className="skeleton" style={{ aspectRatio: "4/3" }} />
                  <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="skeleton" style={{ height: "12px", width: "60%" }} />
                    <div className="skeleton" style={{ height: "20px" }} />
                    <div className="skeleton" style={{ height: "14px", width: "80%" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="products-grid">
              {products.map((p, i) => (
                <div key={p.id} style={{ animationDelay: `${i * 0.05}s` }}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-emoji">🔍</span>
              <h3>Nenhum produto encontrado</h3>
              <p>Tente outro filtro ou categoria.</p>
              <button className="btn-clear" onClick={() => setSearchParams({})}>Limpar filtros</button>
            </div>
          )}
        </main>
      </div>

      {filtersOpen && <div className="sidebar-overlay" onClick={() => setFiltersOpen(false)} />}
    </div>
  );
}
