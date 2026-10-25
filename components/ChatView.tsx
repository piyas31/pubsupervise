"use client";
import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
export default function ChatView({ role, me }: { role: "student" | "supervisor"; me: string }) {
  const [groups, setGroups] = useState<any[]>([]); const [gid, setGid] = useState(""); const [msgs, setMsgs] = useState<any[]>([]); const [text, setText] = useState("");
  const sock = useRef<Socket | null>(null); const end = useRef<HTMLDivElement>(null); const cur = useRef("");
  useEffect(() => {
    fetch(`/api/groups?as=${role}`).then((r) => r.json()).then((d) => { setGroups(d.groups || []); if (d.groups?.[0]) setGid(d.groups[0].id); });
    const s = io(); sock.current = s;
    s.on("message", (m: any) => { if (m.groupId === cur.current) setMsgs((p) => [...p, m]); });
    return () => { s.disconnect(); };
  }, []);
  useEffect(() => {
    if (!gid) return; cur.current = gid;
    sock.current?.emit("join-group", gid);
    sock.current?.on("connect", () => sock.current?.emit("join-group", cur.current));
    fetch(`/api/messages?groupId=${gid}`).then((r) => r.json()).then((d) => Array.isArray(d) && setMsgs(d));
  }, [gid]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  const send = (e: React.FormEvent) => { e.preventDefault(); if (!text.trim()) return; sock.current?.emit("send", { groupId: gid, body: text }); setText(""); };
  return (<div className="wrap" style={{ maxWidth: 780 }}><h1>Private chat</h1><p className="muted">Visible only to the team and the assigned supervisor.</p>
    {groups.length === 0 ? <p className="muted">No project group yet.</p> : <>
      <select value={gid} onChange={(e) => { setGid(e.target.value); setMsgs([]); }} style={{ margin: "12px 0", maxWidth: 400 }}>{groups.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>
      <div className="card" style={{ height: 420, overflow: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
        {msgs.length === 0 && <p className="muted">No messages yet.</p>}
        {msgs.map((m) => <div key={m.id} style={{ alignSelf: m.senderId === me ? "flex-end" : "flex-start", maxWidth: "75%", background: m.senderId === me ? "var(--brand)" : "#eef0f6", color: m.senderId === me ? "#fff" : "var(--txt)", padding: "8px 12px", borderRadius: 12 }}>
          <div style={{ fontSize: 11, opacity: 0.75 }}>{m.sender.name} | {new Date(m.createdAt).toLocaleTimeString()}</div>{m.body}</div>)}<div ref={end} /></div>
      <form onSubmit={send} className="row" style={{ marginTop: 10, flexWrap: "nowrap" }}><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" /><button className="btn">Send</button></form></>}
  </div>);
}
