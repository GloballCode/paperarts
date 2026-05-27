// src/pages/Cart.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Tag, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";
import "./Cart.css";

export default function Cart() {
  const { items, removeItem, coupon, setCoupon, subtotal, discount, total, count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const q = query(
        collection(db, "coupons"),
        where("code", "==", couponInput.toUpperCase()),
        where("active", "==", true)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const couponData = snap.docs[0].data();
        setCoupon({ ...couponData, id: snap.docs[0].id });
        toast.success(`Cupom aplicado! ${couponData.percent}% de desconto 🎉`);
      } else {
        toast.error("Cupom inválido ou expirado");
      }
    } catch (err) {
      toast.error("Erro ao verificar cupom");
    }
    setCouponLoading(false);
  }

  function handleCheckout() {
    if (!user) {
      toast.error("Faça login para continuar");
      navigate("/login?redirect=/carrinho");
      return;
    }
    navigate("/checkout");
  }

  if (count === 0) return (
    <div className="cart-empty">
      <div className="cart-empty-content">
        <span className="cart-empty-emoji">🛍️</span>
        <h2>Seu carrinho está vazio</h2>
        <p>Explore nossa loja e encontre produtos incríveis!</p>
        <Link to="/loja" className="btn-shop-now">
          <ShoppingBag size={18} /> Ver produtos
        </Link>
      </div>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="cart-title">Carrinho</h1>

        <div className="cart-grid">
          {/* Items */}
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item animate-fadeUp">
                <div className="cart-item-image">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} />
                  ) : (
                    <div className="cart-img-placeholder">✦</div>
                  )}
                </div>
                <div className="cart-item-info">
                  <span className="badge badge-rose" style={{ fontSize: "10px" }}>{item.category}</span>
                  <h3 className="cart-item-name">{item.name}</h3>
                  <p className="cart-item-desc">{item.description?.substring(0, 60)}...</p>
                </div>
                <div className="cart-item-right">
                  <span className="cart-item-price">
                    R$ {item.price?.toFixed(2).replace(".", ",")}
                  </span>
                  <button className="btn-remove" onClick={() => removeItem(item.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h3 className="summary-title">Resumo do pedido</h3>

            {/* Coupon */}
            <div className="coupon-section">
              <label className="coupon-label"><Tag size={14} /> Cupom de desconto</label>
              {coupon ? (
                <div className="coupon-applied">
                  <span>🎉 <strong>{coupon.code}</strong> — {coupon.percent}% off</span>
                  <button onClick={() => setCoupon(null)} className="coupon-remove">×</button>
                </div>
              ) : (
                <div className="coupon-input-row">
                  <input
                    type="text"
                    placeholder="Digite o código"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="coupon-input"
                    onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                  />
                  <button
                    onClick={applyCoupon}
                    disabled={couponLoading}
                    className="btn-coupon"
                  >
                    {couponLoading ? "..." : "Aplicar"}
                  </button>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="summary-lines">
              <div className="summary-line">
                <span>Subtotal ({count} item{count > 1 ? "s" : ""})</span>
                <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
              </div>
              {discount > 0 && (
                <div className="summary-line discount">
                  <span>Desconto ({coupon.percent}%)</span>
                  <span>− R$ {discount.toFixed(2).replace(".", ",")}</span>
                </div>
              )}
              <div className="summary-line total">
                <span>Total</span>
                <span>R$ {total.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>

            <button className="btn-checkout" onClick={handleCheckout}>
              Finalizar pedido <ArrowRight size={18} />
            </button>

            <div className="summary-safe">
              🔒 Pagamento seguro · PIX ou Cartão
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
