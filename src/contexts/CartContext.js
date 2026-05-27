// src/contexts/CartContext.js
import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("paperarts_cart") || "[]");
    } catch {
      return [];
    }
  });
  const [coupon, setCoupon] = useState(null);

  useEffect(() => {
    localStorage.setItem("paperarts_cart", JSON.stringify(items));
  }, [items]);

  function addItem(product) {
    setItems((prev) => {
      if (prev.find((i) => i.id === product.id)) return prev;
      return [...prev, product];
    });
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function clearCart() {
    setItems([]);
    setCoupon(null);
    localStorage.removeItem("paperarts_cart");
  }

  const subtotal = items.reduce((sum, i) => sum + i.price, 0);
  const discount = coupon ? subtotal * (coupon.percent / 100) : 0;
  const total = Math.max(0, subtotal - discount);
  const count = items.length;

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart, coupon, setCoupon, subtotal, discount, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
