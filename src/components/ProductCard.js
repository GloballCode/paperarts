// src/components/ProductCard.js
import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const { addItem, items } = useCart();
  const inCart = items.some((i) => i.id === product.id);

  const categoryColors = {
    "Agendas": "badge-rose",
    "Cartões SUS": "badge-blue",
    "Cadernetas de Saúde": "badge-mint",
    "Painéis de Festa": "badge-sand",
  };

  return (
    <div className="product-card animate-fadeUp">
      <Link to={`/produto/${product.id}`} className="product-image-link">
        <div className="product-image-wrapper">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="product-image" />
          ) : (
            <div className="product-image-placeholder">
              <span>✦</span>
            </div>
          )}
          <div className="product-overlay">
            <span className="overlay-text">Ver produto</span>
          </div>
        </div>
      </Link>

      <div className="product-info">
        <span className={`badge ${categoryColors[product.category] || "badge-rose"}`}>
          {product.category}
        </span>

        <Link to={`/produto/${product.id}`}>
          <h3 className="product-name">{product.name}</h3>
        </Link>

        <p className="product-desc">{product.description?.substring(0, 80)}{product.description?.length > 80 ? "..." : ""}</p>

        <div className="product-footer">
          <span className="product-price">
            R$ {product.price?.toFixed(2).replace(".", ",")}
          </span>

          <button
            className={`btn-add-cart ${inCart ? "in-cart" : ""}`}
            onClick={() => !inCart && addItem(product)}
            disabled={inCart}
          >
            {inCart ? <><Check size={15} /> Adicionado</> : <><ShoppingBag size={15} /> Adicionar</>}
          </button>
        </div>
      </div>
    </div>
  );
}
