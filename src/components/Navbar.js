// src/components/Navbar.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, User, LogOut, Settings, Menu, X, Search } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import toast from "react-hot-toast";
import "./Navbar.css";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  async function handleLogout() {
    await logout();
    toast.success("Até logo! 👋");
    navigate("/");
  }

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/loja?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">✦</span>
          <span className="logo-text">Paper<em>Arts</em></span>
        </Link>

        {/* Desktop Links */}
        <div className="navbar-links">
          <Link to="/loja" className="nav-link">Loja</Link>
          <Link to="/loja?cat=Agendas" className="nav-link">Agendas</Link>
          <Link to="/loja?cat=Cartões SUS" className="nav-link">Cartões SUS</Link>
          <Link to="/loja?cat=Painéis de Festa" className="nav-link">Festas</Link>
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          <button className="icon-btn" onClick={() => setSearchOpen(!searchOpen)} aria-label="Pesquisar">
            <Search size={20} />
          </button>

          <Link to="/carrinho" className="icon-btn cart-btn" aria-label="Carrinho">
            <ShoppingBag size={20} />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>

          {user ? (
            <div className="user-menu-wrapper">
              <button className="user-btn">
                <div className="user-avatar">
                  {user.displayName?.[0]?.toUpperCase() || "U"}
                </div>
              </button>
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <p className="dropdown-name">{user.displayName}</p>
                  <p className="dropdown-email">{user.email}</p>
                </div>
                <Link to="/minha-conta" className="dropdown-item">
                  <User size={15} /> Minha Conta
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="dropdown-item dropdown-admin">
                    <Settings size={15} /> Painel Admin
                  </Link>
                )}
                <button onClick={handleLogout} className="dropdown-item dropdown-logout">
                  <LogOut size={15} /> Sair
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="btn-nav-login">Entrar</Link>
          )}

          <button className="icon-btn mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {searchOpen && (
        <div className="search-overlay animate-fadeIn">
          <form onSubmit={handleSearch} className="search-form container">
            <Search size={18} className="search-icon" />
            <input
              autoFocus
              type="text"
              placeholder="Pesquisar produtos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-submit">Buscar</button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu animate-fadeIn">
          <Link to="/loja" className="mobile-link" onClick={() => setMenuOpen(false)}>Loja</Link>
          <Link to="/loja?cat=Agendas" className="mobile-link" onClick={() => setMenuOpen(false)}>Agendas</Link>
          <Link to="/loja?cat=Cartões SUS" className="mobile-link" onClick={() => setMenuOpen(false)}>Cartões SUS</Link>
          <Link to="/loja?cat=Cadernetas de Saúde" className="mobile-link" onClick={() => setMenuOpen(false)}>Cadernetas de Saúde</Link>
          <Link to="/loja?cat=Painéis de Festa" className="mobile-link" onClick={() => setMenuOpen(false)}>Painéis de Festa</Link>
          {user ? (
            <>
              <Link to="/minha-conta" className="mobile-link" onClick={() => setMenuOpen(false)}>Minha Conta</Link>
              {isAdmin && <Link to="/admin" className="mobile-link" onClick={() => setMenuOpen(false)}>Admin</Link>}
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="mobile-link mobile-logout">Sair</button>
            </>
          ) : (
            <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Entrar / Cadastrar</Link>
          )}
        </div>
      )}
    </nav>
  );
}
