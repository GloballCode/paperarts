// src/pages/Checkout.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../firebase";
import { collection, addDoc, doc, updateDoc, arrayUnion, serverTimestamp } from "firebase/firestore";
import { QrCode, CreditCard, Check, Copy } from "lucide-react";
import toast from "react-hot-toast";
import "./Checkout.css";

// 🔧 PIX: substitua com sua chave PIX real
const PIX_KEY = "SEU_EMAIL_OU_CHAVE_PIX@email.com";
const PIX_RECEIVER = "PaperArts";

export default function Checkout() {
  const { items, total, coupon, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState("pix");
  const [step, setStep] = useState("select"); // select | pix | card | success
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  // Card form
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvv: "" });

  async function createOrder(method, status = "pending") {
    const orderRef = await addDoc(collection(db, "orders"), {
      userId: user.uid,
      userEmail: user.email,
      userName: user.displayName,
      items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, pdfUrl: i.pdfUrl })),
      total,
      couponCode: coupon?.code || null,
      paymentMethod: method,
      status,
      createdAt: serverTimestamp(),
    });
    return orderRef.id;
  }

  async function handlePixConfirm() {
    setLoading(true);
    try {
      // In production: integrate with payment gateway (Mercado Pago, PagSeguro, etc.)
      // For now, creates order as "pending_pix" and admin confirms manually
      const id = await createOrder("pix", "pending_pix");
      setOrderId(id);
      setStep("success");
      toast.success("Pedido registrado! Aguardando confirmação do PIX.");
    } catch (err) {
      toast.error("Erro ao criar pedido");
    }
    setLoading(false);
  }

  async function handleCardPayment(e) {
    e.preventDefault();
    setLoading(true);
    try {
      // 🔧 INTEGRAÇÃO CARTÃO: veja instruções no README
      // Aqui você integraria com Mercado Pago SDK ou PagSeguro
      // Simulando aprovação para fins de desenvolvimento
      const id = await createOrder("card", "paid");
      setOrderId(id);
      // Libera PDFs para o usuário
      await updateDoc(doc(db, "users", user.uid), {
        purchases: arrayUnion(...items.map((i) => i.id)),
      });
      clearCart();
      setStep("success");
      toast.success("Pagamento aprovado! 🎉");
    } catch (err) {
      toast.error("Erro no pagamento");
    }
    setLoading(false);
  }

  // Simple PIX QR code placeholder (in production: use payment API)
  const pixCode = `00020126580014BR.GOV.BCB.PIX0136${PIX_KEY}5204000053039865406${total.toFixed(2)}5802BR5913${PIX_RECEIVER}6009SAO PAULO62070503***6304`;

  if (step === "success") return (
    <div className="checkout-success">
      <div className="success-card">
        <div className="success-icon"><Check size={40} /></div>
        <h2>Pedido realizado! 🎉</h2>
        {paymentMethod === "pix" ? (
          <p>Após confirmarmos seu PIX, seus PDFs estarão disponíveis em <strong>Minha Conta</strong>.</p>
        ) : (
          <p>Seus PDFs já estão disponíveis! Acesse em <strong>Minha Conta → Minhas Compras</strong>.</p>
        )}
        <div className="success-actions">
          <button className="btn-my-account" onClick={() => navigate("/minha-conta")}>
            Ir para Minha Conta
          </button>
          <button className="btn-keep-shopping" onClick={() => navigate("/loja")}>
            Continuar comprando
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="checkout-title">Finalizar Pedido</h1>

        <div className="checkout-grid">
          <div className="checkout-main">
            {/* Step 1: Choose method */}
            {step === "select" && (
              <div className="checkout-card animate-fadeUp">
                <h3 className="card-title">Forma de pagamento</h3>
                <div className="payment-methods">
                  <button
                    className={`method-btn ${paymentMethod === "pix" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("pix")}
                  >
                    <QrCode size={24} />
                    <div>
                      <strong>PIX</strong>
                      <span>Pagamento instantâneo</span>
                    </div>
                  </button>
                  <button
                    className={`method-btn ${paymentMethod === "card" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("card")}
                  >
                    <CreditCard size={24} />
                    <div>
                      <strong>Cartão de crédito</strong>
                      <span>Até 12x sem juros</span>
                    </div>
                  </button>
                </div>
                <button
                  className="btn-next"
                  onClick={() => setStep(paymentMethod)}
                >
                  Continuar →
                </button>
              </div>
            )}

            {/* PIX */}
            {step === "pix" && (
              <div className="checkout-card animate-fadeUp">
                <h3 className="card-title">Pagamento via PIX</h3>
                <div className="pix-section">
                  <div className="pix-qr">
                    <QrCode size={120} color="var(--rose-500)" />
                    <p className="pix-hint">QR Code gerado pela API de pagamento</p>
                  </div>
                  <div className="pix-key-section">
                    <p className="pix-label">Chave PIX:</p>
                    <div className="pix-key-row">
                      <span className="pix-key">{PIX_KEY}</span>
                      <button
                        className="btn-copy"
                        onClick={() => { navigator.clipboard.writeText(PIX_KEY); toast.success("Chave copiada!"); }}
                      >
                        <Copy size={14} /> Copiar
                      </button>
                    </div>
                  </div>
                  <div className="pix-amount">
                    Valor: <strong>R$ {total.toFixed(2).replace(".", ",")}</strong>
                  </div>
                  <p className="pix-instructions">
                    Após realizar o pagamento, clique em "Confirmar pagamento". Seu pedido será liberado após a confirmação.
                  </p>
                  <button className="btn-pix-confirm" onClick={handlePixConfirm} disabled={loading}>
                    {loading ? "Processando..." : "✓ Já paguei, confirmar"}
                  </button>
                  <button className="btn-back-link" onClick={() => setStep("select")}>← Voltar</button>
                </div>
              </div>
            )}

            {/* Card */}
            {step === "card" && (
              <div className="checkout-card animate-fadeUp">
                <h3 className="card-title">Dados do cartão</h3>
                <form onSubmit={handleCardPayment} className="card-form">
                  <div className="form-group">
                    <label>Nome no cartão</label>
                    <input
                      type="text"
                      placeholder="Como está impresso no cartão"
                      value={card.name}
                      onChange={(e) => setCard({ ...card, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Número do cartão</label>
                    <input
                      type="text"
                      placeholder="0000 0000 0000 0000"
                      maxLength={19}
                      value={card.number}
                      onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g,"").replace(/(\d{4})/g,"$1 ").trim() })}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Validade</label>
                      <input
                        type="text"
                        placeholder="MM/AA"
                        maxLength={5}
                        value={card.expiry}
                        onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input
                        type="text"
                        placeholder="123"
                        maxLength={4}
                        value={card.cvv}
                        onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g,"") })}
                        required
                      />
                    </div>
                  </div>
                  <div className="card-notice">
                    🔧 <strong>Modo desenvolvimento:</strong> integre com Mercado Pago ou PagSeguro (veja README).
                  </div>
                  <button type="submit" className="btn-pay" disabled={loading}>
                    {loading ? "Processando..." : `Pagar R$ ${total.toFixed(2).replace(".", ",")}`}
                  </button>
                  <button type="button" className="btn-back-link" onClick={() => setStep("select")}>← Voltar</button>
                </form>
              </div>
            )}
          </div>

          {/* Order summary */}
          <div className="checkout-summary">
            <h3 className="card-title">Resumo</h3>
            {items.map((item) => (
              <div key={item.id} className="checkout-item">
                <span className="ci-name">{item.name}</span>
                <span className="ci-price">R$ {item.price?.toFixed(2).replace(".", ",")}</span>
              </div>
            ))}
            <div className="checkout-total">
              <span>Total</span>
              <span>R$ {total.toFixed(2).replace(".", ",")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
