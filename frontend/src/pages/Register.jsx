import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register({ onLogin }) {
  const [form, setForm] = useState({ name:"", email:"", phone:"", password:"", description:"", logo:"" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  function change(e) { setForm({...form, [e.target.name]: e.target.value}); }
  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      localStorage.setItem("token", data.token); onLogin(); navigate("/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Registration failed"); }
    finally { setLoading(false); }
  }
  return <section className="auth-card wide">
    <h1>Create organization</h1>
    <form onSubmit={submit}>
      <label>Organization name<input name="name" required value={form.name} onChange={change}/></label>
      <label>Email<input name="email" type="email" required value={form.email} onChange={change}/></label>
      <label>Phone<input name="phone" required value={form.phone} onChange={change}/></label>
      <label>Password (minimum 8 characters)<input name="password" type="password" minLength="8" required value={form.password} onChange={change}/></label>
      <label>Logo URL (optional)<input name="logo" value={form.logo} onChange={change}/></label>
      <label>Description<textarea name="description" value={form.description} onChange={change}/></label>
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? "Creating..." : "Register"}</button>
    </form>
    <p>Already registered? <Link to="/login">Login</Link></p>
  </section>;
}
