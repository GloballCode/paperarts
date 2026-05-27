// src/pages/Home.js
import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, Shield, Heart, Star } from "lucide-react";
import "./Home.css";

const CATEGORIES = [
  { name: "Agendas", emoji: "📓", color: "cat-rose", desc: "Agendas personalizadas para organizar sua vida com estilo" },
  { name: "Cartões SUS", emoji: "💊", color: "cat-blue", desc: "Cartões prontos para imprimir e organizar sua saúde" },
  { name: "Cadernetas de Saúde", emoji: "🏥", color: "cat-mint", desc: "Cadernetas completas para acompanhar seu histórico" },
  { name: "Painéis de Festa", emoji: "🎉", color: "cat-sand", desc: "Decorações lindas para tornar sua festa inesquecível" },
  { name: "Etiquetas", emoji: "🏷️", color: "cat-lavender", desc: "Etiquetas para organizar, presentear e personalizar" },
  { name: "Convites", emoji: "✉️", color: "cat-peach", desc: "Convites únicos para datas especiais" },
];

export default function Home() {
  return (
    <main className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob blob-1" />
          <div className="hero-blob blob-2" />
          <div className="hero-blob blob-3" />
        </div>
        <div className="hero-content container">
          <div className="hero-tag animate-fadeUp">
            <Star size={12} fill="currentColor" /> Papelaria digital com amor
          </div>
          <h1 className="hero-title animate-fadeUp" style={{ animationDelay: "0.1s" }}>
            Baixe, imprima<br />& <em>encante</em>
          </h1>
          <p className="hero-subtitle animate-fadeUp" style={{ animationDelay: "0.2s" }}>
            Papelaria personalizada em PDF pronta para imprimir.<br />
            Do planejamento à festa, temos tudo que você precisa. ✨
          </p>
          <div className="hero-actions animate-fadeUp" style={{ animationDelay: "0.3s" }}>
            <Link to="/loja" className="btn-hero-primary">
              Ver coleção <ArrowRight size={18} />
            </Link>
            <Link to="/loja" className="btn-hero-secondary">
              Explorar categorias
            </Link>
          </div>

          <div className="hero-stats animate-fadeUp" style={{ animationDelay: "0.4s" }}>
            <div className="stat">
              <span className="stat-num">200+</span>
              <span className="stat-label">produtos</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">PDF</span>
              <span className="stat-label">instantâneo</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">❤️</span>
              <span className="stat-label">feito com amor</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features container">
        <div className="feature-card">
          <div className="feature-icon" style={{ background: "var(--rose-100)", color: "var(--rose-500)" }}>
            <Download size={22} />
          </div>
          <h3>Download imediato</h3>
          <p>Após o pagamento confirmado, seu PDF fica disponível na hora.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" style={{ background: "var(--baby-blue)", color: "var(--baby-blue-deep)" }}>
            <Shield size={22} />
          </div>
          <h3>Pagamento seguro</h3>
          <p>PIX ou cartão de crédito com total segurança e praticidade.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" style={{ background: "var(--lavender)", color: "#7c3aed" }}>
            <Heart size={22} />
          </div>
          <h3>Designs exclusivos</h3>
          <p>Cada produto criado com carinho, pensado no menor detalhe.</p>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Nossas categorias</h2>
            <p className="section-subtitle">Encontre o que você precisa na categoria certa</p>
          </div>

          <div className="categories-grid">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/loja?cat=${encodeURIComponent(cat.name)}`}
                className={`category-card ${cat.color}`}
              >
                <span className="cat-emoji">{cat.emoji}</span>
                <h3 className="cat-name">{cat.name}</h3>
                <p className="cat-desc">{cat.desc}</p>
                <span className="cat-link">Ver todos <ArrowRight size={14} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section container">
        <div className="cta-card">
          <div className="cta-blob" />
          <h2>Pronta para começar?</h2>
          <p>Mais de 200 produtos esperando por você. Baixe, imprima e use!</p>
          <Link to="/loja" className="btn-cta">
            Explorar a loja <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-logo">
            <span>✦</span> Paper<em>Arts</em>
          </div>
          <p className="footer-copy">© 2025 PaperArts · Papelaria digital com amor 💕</p>
        </div>
      </footer>
    </main>
  );
}
