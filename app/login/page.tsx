"use client";
import { useState } from "react";
export default function Login() {
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json();
    if (r.ok) location.href = d.redirect; else { setErr(d.error); setBusy(false); }
  }
  return (<div className="auth"><form className="card" onSubmit={submit}>
    <img className="logo" src="/logo.png" alt="PUB" /><h2>Welcome back</h2><div className="muted">Log in to PubSupervise</div>
    <label>Email or username</label><input type="text" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
    <label>Password</label><input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
    {err && <div className="err">{err}</div>}
    <button className="btn" style={{ width: "100%", marginTop: 18 }} disabled={busy}>{busy ? "Signing in..." : "Log in"}</button>
    <p className="muted" style={{ textAlign: "center" }}><a href="/forgot">Forgot password?</a> | New student? <a href="/register">Create an account</a></p>
  </form></div>);
}
