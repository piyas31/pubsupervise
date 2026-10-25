import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
export const dynamic = "force-dynamic";
const DAY = 86400000;
export default async function Risk() {
  if (!(await requireRole("COORDINATOR"))) redirect("/login");
  const now = Date.now();
  const groups = await prisma.projectGroup.findMany({ include: { supervisor: { select: { name: true } }, members: { include: { user: { select: { name: true } } } }, milestones: { include: { submissions: { select: { createdAt: true } } } }, meetings: { select: { scheduledAt: true } }, proposals: { select: { status: true } } } });
  const rows = groups.map((g) => {
    const reasons: string[] = []; let score = 0;
    const od = g.milestones.filter((m) => m.dueDate.getTime() < now && ["PENDING", "REVISION_REQUESTED"].includes(m.status)).length;
    if (od) { reasons.push(`${od} overdue milestone${od > 1 ? "s" : ""}`); score += od * 2; }
    if (!g.supervisorId) { reasons.push("No supervisor assigned"); score += 3; }
    else {
      const lastMeet = Math.max(0, ...g.meetings.filter((m) => m.scheduledAt.getTime() < now).map((m) => m.scheduledAt.getTime()));
      if (now - lastMeet > 30 * DAY) { reasons.push("No meeting in the last 30 days"); score += 1; }
      if (!g.milestones.length) { reasons.push("No milestones defined"); score += 1; }
    }
    const waiting = g.milestones.filter((m) => m.status === "SUBMITTED" && m.submissions[0] && now - m.submissions[0].createdAt.getTime() > 7 * DAY).length;
    if (waiting) { reasons.push(`${waiting} submission${waiting > 1 ? "s" : ""} awaiting review for over 7 days`); score += waiting; }
    if (g.proposals[0]?.status === "REVISION_REQUESTED") { reasons.push("Proposal revision pending"); score += 1; }
    return { g, reasons, score, level: score >= 4 ? "High" : score >= 2 ? "Medium" : "Low" };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
  const count = (l: string) => rows.filter((r) => r.level === l).length;
  return (<div className="wrap"><h1>Risky projects</h1><p className="muted">Projects that need attention, ranked by risk. {groups.length} projects in total.</p>
    <div className="grid" style={{ margin: "16px 0", padding: 0 }}>{["High", "Medium", "Low"].map((l) => <div key={l} className="card"><h3>{l} risk</h3><p style={{ fontSize: 28, fontWeight: 700 }}>{count(l)}</p></div>)}</div>
    {rows.length === 0 && <div className="ok">All projects are on track.</div>}
    {rows.map(({ g, reasons, level }) => <div className="card" key={g.id} style={{ marginBottom: 12 }}><div className="row" style={{ justifyContent: "space-between" }}><h3>{g.title}</h3><span className={"badge " + (level === "High" ? "REJECTED" : level === "Medium" ? "PENDING_APPROVAL" : "")}>{level} risk</span></div>
      <p className="muted">Supervisor: {g.supervisor?.name || "None"} | Team: {g.members.map((m) => m.user.name).join(", ")}</p><ul style={{ margin: "8px 0 0 18px" }}>{reasons.map((r) => <li key={r}>{r}</li>)}</ul></div>)}</div>);
}
