"use client";
import { useState } from "react";
export default function Register() {
  const [step, setStep] = useState<"form" | "otp" | "done">("form");
  const [f, setF] = useState({ name: "", email: "", phone: "", studentId: "", password: "" });
  const [otp, setOtp] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  async function post(url: string, body: any) {
    setBusy(true); setErr("");
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) { setErr(d.error); return false; } return true;
  }
  return (<div className="auth"><div className="card">
    <img className="logo" src="/logo.png" alt="PUB" />
    {step === "form" && <form onSubmit={async (e) => { e.preventDefault(); if (await post("/api/auth/register", f)) setStep("otp"); }}>
      <h2>Student registration</h2><div className="muted">A verification code will be sent to your email.</div>
      <label>Full name</label><input required value={f.name} onChange={set("name")} />
      <label>Email</label><input type="email" required value={f.email} onChange={set("email")} />
      <label>Phone number</label><input required value={f.phone} onChange={set("phone")} />
      <label>Student ID</label><input required value={f.studentId} onChange={set("studentId")} />
      <label>Password (min 8 characters)</label><input type="password" minLength={8} required value={f.password} onChange={set("password")} />
      {err && <div className="err">{err}</div>}
      <button className="btn" style={{ width: "100%", marginTop: 18 }} disabled={busy}>{busy ? "Sending code..." : "Register"}</button>
    </form>}
    {step === "otp" && <form onSubmit={async (e) => { e.preventDefault(); if (await post("/api/auth/verify-otp", { email: f.email, otp })) setStep("done"); }}>
      <h2>Verify your email</h2><div className="muted">Enter the 6-digit code sent to {f.email}.</div>
      <label>Verification code</label><input required maxLength={6} inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value)} style={{ fontSize: 24, letterSpacing: 8, textAlign: "center" }} />
      {err && <div className="err">{err}</div>}
      <button className="btn" style={{ width: "100%", marginTop: 18 }} disabled={busy}>Verify</button>
      <button type="button" className="btn ghost" style={{ width: "100%", marginTop: 8 }} disabled={busy} onClick={() => post("/api/auth/register", f)}>Resend code</button>
    </form>}
    {step === "done" && <div><h2>Email verified</h2><div className="ok">Your account is now pending coordinator approval. You will be able to log in once it is approved.</div><a className="btn" style={{ marginTop: 16 }} href="/login">Back to login</a></div>}
  </div></div>);
}
