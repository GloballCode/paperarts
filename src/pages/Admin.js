// src/pages/Admin.js
import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  updateDoc,
  arrayUnion
} from "firebase/firestore";
import { Plus, Trash2, Package, DollarSign, BarChart2, X, Upload } from "lucide-react";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import toast from "react-hot-toast";
import "./Admin.css";

const CATEGORIES = ["Agendas", "Cartões SUS", "Cadernetas de Saúde", "Painéis de Festa", "Etiquetas", "Convites", "Planejadores", "Kits Completos"];

const EMPTY_PRODUCT = { name: "", description: "", price: "", category: CATEGORIES[0], imageUrl: "", pdfUrl: "", tags: "" };

export default function Admin() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [dateRange, setDateRange] = useState("7");

  useEffect(() => {
    if (!isAdmin) { navigate("/"); return; }
    fetchData();
  }, [isAdmin]);

  async function fetchData() {
    setLoading(true);
    try {
      const [pSnap, oSnap] = await Promise.all([
        getDocs(query(collection(db, "products"), orderBy("createdAt", "desc"))),
        getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc")))
      ]);
      setProducts(pSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setOrders(oSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  async function handleAddProduct(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "products"), {
        ...form,
        price: parseFloat(form.price),
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
        createdAt: serverTimestamp(),
      });
      toast.success("Produto adicionado! 🎉");
      setForm(EMPTY_PRODUCT);
      setShowForm(false);
      fetchData();
    } catch (err) {
      toast.error("Erro ao adicionar produto");
    }
    setSaving(false);
  }

  async function handleDelete(id) {
    if (!window.confirm("Remover este produto?")) return;
    try {
      await deleteDoc(doc(db, "products", id));
      toast.success("Produto removido");
      fetchData();
    } catch (err) {
      toast.error("Erro ao remover");
    }
  }

  async function approveOrder(order) {
    try {
      // Atualiza status do pedido
      await updateDoc(doc(db, "orders", order.id), {
        status: "paid",
      });

      // Libera produtos pro usuário
      await updateDoc(doc(db, "users", order.userId), {
        purchases: arrayUnion(
          ...order.items.map((i) => i.id)
        ),
      });

      toast.success("Pedido aprovado! 🎉");

      fetchData();

    } catch (err) {
      console.error(err);
      toast.error("Erro ao aprovar pedido");
    }
  }

  // Sales analytics
  const days = parseInt(dateRange);
  const since = subDays(new Date(), days);
  const filteredOrders = orders.filter(o => {
    if (!o.createdAt?.toDate) return false;
    return o.createdAt.toDate() >= since && o.status === "paid";
  });

  const totalRevenue = filteredOrders.reduce((s, o) => s + (o.total || 0), 0);
  const totalItems = filteredOrders.reduce((s, o) => s + (o.items?.length || 0), 0);

  if (!isAdmin) return null;

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1 className="admin-title">Painel Admin</h1>
          <span className="admin-badge">✦ Administrador</span>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          <button className={`tab-btn ${tab === "products" ? "active" : ""}`} onClick={() => setTab("products")}>
            <Package size={16} /> Produtos
          </button>
          <button className={`tab-btn ${tab === "sales" ? "active" : ""}`} onClick={() => setTab("sales")}>
            <BarChart2 size={16} /> Vendas
          </button>
          <button className={`tab-btn ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
            <DollarSign size={16} /> Pedidos
          </button>
        </div>

        {/* Products tab */}
        {tab === "products" && (
          <div className="admin-content animate-fadeIn">
            <div className="content-toolbar">
              <h3>{products.length} produtos cadastrados</h3>
              <button className="btn-add-product" onClick={() => setShowForm(true)}>
                <Plus size={16} /> Novo produto
              </button>
            </div>

            {/* Add product form */}
            {showForm && (
              <div className="product-form-overlay">
                <div className="product-form-modal animate-fadeUp">
                  <div className="modal-header">
                    <h3>Adicionar produto</h3>
                    <button onClick={() => setShowForm(false)}><X size={20} /></button>
                  </div>
                  <form onSubmit={handleAddProduct} className="product-form">
                    <div className="form-row2">
                      <div className="form-group">
                        <label>Nome *</label>
                        <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label>Categoria *</label>
                        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Descrição *</label>
                      <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} required />
                    </div>

                    <div className="form-row2">
                      <div className="form-group">
                        <label>Preço (R$) *</label>
                        <input type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label>Tags (separadas por vírgula)</label>
                        <input type="text" placeholder="agenda, rosa, floral" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>URL da imagem (capa) *</label>
                      <input type="url" placeholder="https://..." value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} />
                      <span className="field-hint">💡 Use Cloudinary (grátis) para hospedar imagens. Veja README.</span>
                    </div>

                    <div className="form-group">
                      <label>URL do PDF *</label>
                      <input type="url" placeholder="https://..." value={form.pdfUrl} onChange={e => setForm({ ...form, pdfUrl: e.target.value })} required />
                      <span className="field-hint">💡 Use Cloudinary ou Google Drive (link direto). Veja README.</span>
                    </div>

                    <div className="form-actions">
                      <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancelar</button>
                      <button type="submit" className="btn-save" disabled={saving}>
                        {saving ? "Salvando..." : "Salvar produto"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Products list */}
            {loading ? (
              <div className="products-list-skeleton">
                {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: "72px", borderRadius: "12px" }} />)}
              </div>
            ) : (
              <div className="admin-products-list">
                {products.map(p => (
                  <div key={p.id} className="admin-product-row">
                    <div className="apr-image">
                      {p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : <span>✦</span>}
                    </div>
                    <div className="apr-info">
                      <h4>{p.name}</h4>
                      <span className="badge badge-rose">{p.category}</span>
                    </div>
                    <span className="apr-price">R$ {p.price?.toFixed(2).replace(".", ",")}</span>
                    <button className="btn-delete" onClick={() => handleDelete(p.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Sales tab */}
        {tab === "sales" && (
          <div className="admin-content animate-fadeIn">
            <div className="content-toolbar">
              <h3>Análise de vendas</h3>
              <select className="date-select" value={dateRange} onChange={e => setDateRange(e.target.value)}>
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
                <option value="90">Últimos 90 dias</option>
                <option value="365">Último ano</option>
              </select>
            </div>

            <div className="sales-stats">
              <div className="sales-stat-card">
                <DollarSign size={22} className="ssc-icon" />
                <span className="ssc-value">R$ {totalRevenue.toFixed(2).replace(".", ",")}</span>
                <span className="ssc-label">Receita no período</span>
              </div>
              <div className="sales-stat-card">
                <Package size={22} className="ssc-icon" />
                <span className="ssc-value">{filteredOrders.length}</span>
                <span className="ssc-label">Pedidos pagos</span>
              </div>
              <div className="sales-stat-card">
                <BarChart2 size={22} className="ssc-icon" />
                <span className="ssc-value">{totalItems}</span>
                <span className="ssc-label">PDFs vendidos</span>
              </div>
              <div className="sales-stat-card">
                <DollarSign size={22} className="ssc-icon" />
                <span className="ssc-value">
                  R$ {filteredOrders.length > 0 ? (totalRevenue / filteredOrders.length).toFixed(2).replace(".", ",") : "0,00"}
                </span>
                <span className="ssc-label">Ticket médio</span>
              </div>
            </div>

            {/* Orders in period */}
            <h4 className="period-orders-title">Pedidos no período</h4>
            <div className="period-orders">
              {filteredOrders.length === 0 ? (
                <p className="no-orders">Nenhuma venda neste período.</p>
              ) : filteredOrders.map(o => (
                <div key={o.id} className="period-order-row">
                  <div>
                    <p className="por-id">#{o.id.slice(0, 8).toUpperCase()}</p>
                    <p className="por-date">{o.createdAt?.toDate ? format(o.createdAt.toDate(), "dd/MM/yyyy HH:mm") : "—"}</p>
                  </div>
                  <p className="por-user">{o.userEmail}</p>
                  <p className="por-items">{o.items?.length || 0} item(s)</p>
                  <p className="por-total">R$ {o.total?.toFixed(2).replace(".", ",")}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All orders tab */}
        {tab === "orders" && (
          <div className="admin-content animate-fadeIn">
            <h3 style={{ marginBottom: "20px" }}>Todos os pedidos ({orders.length})</h3>
            <div className="all-orders">
              {orders.map(o => (
                <div key={o.id} className="all-order-row">
                  <div>
                    <p className="por-id">#{o.id.slice(0, 8).toUpperCase()}</p>
                    <p className="por-date">{o.createdAt?.toDate ? format(o.createdAt.toDate(), "dd/MM/yyyy HH:mm") : "—"}</p>
                  </div>
                  <p className="por-user">{o.userEmail}</p>
                  <span className={`order-status-badge status-${o.status}`}>
                    {o.status === "paid" ? "✓ Pago" : o.status === "pending" ? "⏳ PIX pendente" : o.status}
                  </span>
                  {o.status !== "paid" && (
                    <button
                      className="btn-approve-order"
                      onClick={() => approveOrder(o)}
                    >
                      Aprovar
                    </button>
                  )}
                  <p className="por-total">R$ {o.total?.toFixed(2).replace(".", ",")}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
