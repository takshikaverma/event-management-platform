import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token); onLogin(); navigate("/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Login failed"); }
    finally { setLoading(false); }
  }
  return <section className="auth-card">
    <h1>Organization login</h1>
    <form onSubmit={submit}>
      <label>Email<input type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})} /></label>
      <label>Password<input type="password" required value={form.password} onChange={e => setForm({...form,password:e.target.value})} /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? "Please wait..." : "Login"}</button>
    </form>
    <p>New organization? <Link to="/register">Create an account</Link></p>
  </section>;
}
