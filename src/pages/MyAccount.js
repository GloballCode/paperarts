// src/pages/MyAccount.js
import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../firebase";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { Download, ShoppingBag, Package, Clock } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import "./MyAccount.css";

export default function MyAccount() {
  const { user, userData } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("purchases");

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  async function fetchOrders() {
    try {
      const q = query(
        collection(db, "orders"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );
      const snap = await getDocs(q);
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  const statusLabel = {
    paid: { text: "Pago ✓", class: "status-paid" },
    pending_pix: { text: "Aguardando PIX", class: "status-pending" },
    pending: { text: "Pendente", class: "status-pending" },
    cancelled: { text: "Cancelado", class: "status-cancelled" },
  };

  return (
    <div className="account-page">
      <div className="container">
        {/* Header */}
        <div className="account-header">
          <div className="account-avatar">
            {user?.displayName?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="account-name">{user?.displayName}</h1>
            <p className="account-email">{user?.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="account-stats">
          <div className="stat-card">
            <ShoppingBag size={20} />
            <span className="stat-num">{orders.length}</span>
            <span className="stat-lbl">Pedidos</span>
          </div>
          <div className="stat-card">
            <Package size={20} />
            <span className="stat-num">{orders.filter(o => o.status === "paid").length}</span>
            <span className="stat-lbl">Confirmados</span>
          </div>
          <div className="stat-card">
            <Clock size={20} />
            <span className="stat-num">{orders.filter(o => o.status === "pending_pix").length}</span>
            <span className="stat-lbl">Aguardando</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="account-tabs">
          <button
            className={`tab-btn ${activeTab === "purchases" ? "active" : ""}`}
            onClick={() => setActiveTab("purchases")}
          >
            Minhas Compras
          </button>
          <button
            className={`tab-btn ${activeTab === "downloads" ? "active" : ""}`}
            onClick={() => setActiveTab("downloads")}
          >
            Downloads
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="orders-skeleton">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: "100px", borderRadius: "16px" }} />
            ))}
          </div>
        ) : activeTab === "purchases" ? (
          <div className="orders-list">
            {orders.length === 0 ? (
              <div className="account-empty">
                <span>🛍️</span>
                <p>Você ainda não fez nenhuma compra.</p>
              </div>
            ) : orders.map((order) => (
              <div key={order.id} className="order-card animate-fadeUp">
                <div className="order-top">
                  <div>
                    <p className="order-id">Pedido #{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="order-date">
                      {order.createdAt?.toDate ? format(order.createdAt.toDate(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "—"}
                    </p>
                  </div>
                  <div className="order-right">
                    <span className={`order-status ${statusLabel[order.status]?.class || ""}`}>
                      {statusLabel[order.status]?.text || order.status}
                    </span>
                    <span className="order-total">R$ {order.total?.toFixed(2).replace(".", ",")}</span>
                  </div>
                </div>

                <div className="order-items-list">
                  {order.items?.map((item) => (
                    <div key={item.id} className="order-item-row">
                      <span className="oi-name">{item.name}</span>
                      <span className="oi-price">R$ {item.price?.toFixed(2).replace(".", ",")}</span>
                      {order.status === "paid" && item.pdfUrl && (
                        <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-download-small">
                          <Download size={13} /> Baixar PDF
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Downloads tab — only paid orders
          <div className="downloads-list">
            {orders.filter(o => o.status === "paid").length === 0 ? (
              <div className="account-empty">
                <span>📥</span>
                <p>Nenhum download disponível ainda.</p>
              </div>
            ) : orders.filter(o => o.status === "paid").flatMap(o => o.items || []).map((item, i) => (
              <div key={i} className="download-card animate-fadeUp">
                <div className="download-info">
                  <h4>{item.name}</h4>
                  <p>PDF pronto para download</p>
                </div>
                {item.pdfUrl ? (
                  <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-download-full">
                    <Download size={16} /> Baixar PDF
                  </a>
                ) : (
                  <span className="download-unavailable">URL não configurada</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
