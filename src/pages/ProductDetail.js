// src/pages/ProductDetail.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { ShoppingBag, Check, ArrowLeft, Download } from "lucide-react";
import toast from "react-hot-toast";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, items } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchased, setPurchased] = useState(false);

  const inCart = items.some((i) => i.id === id);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  async function fetchProduct() {
    try {
      const snap = await getDoc(doc(db, "products", id));
      if (snap.exists()) {
        setProduct({ id: snap.id, ...snap.data() });
        // Check if user already purchased
        if (user) {
          const userSnap = await getDoc(doc(db, "users", user.uid));
          const purchases = userSnap.data()?.purchases || [];
          if (purchases.includes(snap.id)) setPurchased(true);
        }
      } else {
        navigate("/loja");
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  function handleAddCart() {
    addItem(product);
    toast.success("Adicionado ao carrinho! 🛍️");
  }

  if (loading) return (
    <div className="product-detail-loading container">
      <div className="skeleton" style={{ height: "400px", borderRadius: "24px" }} />
    </div>
  );

  if (!product) return null;

  return (
    <div className="product-detail-page">
      <div className="container">
        <button className="btn-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Voltar
        </button>

        <div className="detail-grid">
          {/* Image */}
          <div className="detail-image-wrapper">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="detail-image" />
            ) : (
              <div className="detail-image-placeholder">
                <span>✦</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="detail-info">
            <span className="badge badge-rose">{product.category}</span>

            <h1 className="detail-name">{product.name}</h1>

            <p className="detail-description">{product.description}</p>

            {product.tags && product.tags.length > 0 && (
              <div className="detail-tags">
                {product.tags.map((tag) => (
                  <span key={tag} className="tag-chip">{tag}</span>
                ))}
              </div>
            )}

            <div className="detail-includes">
              <h4>O que você vai receber:</h4>
              <ul>
                <li>✦ Arquivo PDF em alta qualidade</li>
                <li>✦ Download imediato após pagamento</li>
                <li>✦ Uso pessoal ilimitado</li>
              </ul>
            </div>

            <div className="detail-price-row">
              <span className="detail-price">
                R$ {product.price?.toFixed(2).replace(".", ",")}
              </span>
            </div>

            {purchased ? (
              <div className="purchased-block">
                <div className="purchased-msg">
                  <Check size={18} /> Você já comprou este produto!
                </div>
                <a
                  href={product.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-download"
                >
                  <Download size={18} /> Baixar PDF
                </a>
              </div>
            ) : (
              <div className="detail-actions">
                <button
                  className={`btn-add-cart-detail ${inCart ? "in-cart" : ""}`}
                  onClick={handleAddCart}
                  disabled={inCart}
                >
                  {inCart ? <><Check size={18} /> No carrinho</> : <><ShoppingBag size={18} /> Adicionar ao carrinho</>}
                </button>
                {inCart && (
                  <button className="btn-go-cart" onClick={() => navigate("/carrinho")}>
                    Ir para o carrinho →
                  </button>
                )}
              </div>
            )}

            <div className="detail-guarantee">
              🔒 Pagamento 100% seguro · 📥 Download instantâneo
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
