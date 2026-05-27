// src/pages/Auth.js
import React, { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import "./Auth.css";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        toast.success(`Bem-vinda de volta! 💕`);
      } else {
        if (form.password !== form.confirm) {
          toast.error("As senhas não coincidem");
          setLoading(false);
          return;
        }
        if (form.password.length < 6) {
          toast.error("Senha deve ter pelo menos 6 caracteres");
          setLoading(false);
          return;
        }
        await register(form.email, form.password, form.name);
        toast.success("Conta criada! Bem-vinda ao PaperArts 🌸");
      }
      navigate(redirect);
    } catch (err) {
      const msg = {
        "auth/user-not-found": "Email não encontrado",
        "auth/wrong-password": "Senha incorreta",
        "auth/email-already-in-use": "Email já cadastrado",
        "auth/invalid-email": "Email inválido",
        "auth/too-many-requests": "Muitas tentativas. Tente novamente mais tarde.",
      }[err.code] || "Erro ao entrar. Tente novamente.";
      toast.error(msg);
    }
    setLoading(false);
  }

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-blob ab1" />
        <div className="auth-blob ab2" />
      </div>

      <div className="auth-card animate-fadeUp">
        <Link to="/" className="auth-logo">
          <span>✦</span> Paper<em>Arts</em>
        </Link>

        <h2 className="auth-title">
          {isLogin ? "Bem-vinda de volta 💕" : "Criar conta 🌸"}
        </h2>
        <p className="auth-subtitle">
          {isLogin ? "Entre na sua conta para continuar" : "Cadastre-se e comece a baixar"}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="auth-field">
              <label>Seu nome</label>
              <input
                type="text"
                placeholder="Como podemos te chamar?"
                value={form.name}
                onChange={update("name")}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={update("email")}
              required
            />
          </div>

          <div className="auth-field">
            <label>Senha</label>
            <input
              type="password"
              placeholder={isLogin ? "Sua senha" : "Mínimo 6 caracteres"}
              value={form.password}
              onChange={update("password")}
              required
            />
          </div>

          {!isLogin && (
            <div className="auth-field">
              <label>Confirmar senha</label>
              <input
                type="password"
                placeholder="Repita a senha"
                value={form.confirm}
                onChange={update("confirm")}
                required
              />
            </div>
          )}

          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? "Carregando..." : isLogin ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? (
            <p>Não tem conta? <button onClick={() => setIsLogin(false)}>Cadastre-se</button></p>
          ) : (
            <p>Já tem conta? <button onClick={() => setIsLogin(true)}>Entrar</button></p>
          )}
        </div>
      </div>
    </div>
  );
}
