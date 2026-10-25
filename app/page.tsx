import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getUser, panelFor } from "@/lib/auth";
import { ROLE_COLOR, primaryRole } from "@/lib/roles";
export const dynamic = "force-dynamic";
const roleCards = [
  ["STUDENT", "Student", "S", "Submit proposals, upload milestone work, chat with your supervisor and track meetings."],
  ["SUPERVISOR", "Supervisor", "T", "Review proposals, approve milestones, give feedback and schedule meetings."],
  ["COORDINATOR", "Coordinator", "C", "Assign supervisors by workload, monitor risky projects and publish research."],
  ["BOARD_MEMBER", "Board Member", "B", "Evaluate defenses with a clear scoring rubric on defense day."],
];
const steps = [["Register", "Verify your email and get approved by the coordinator."], ["Propose", "Submit your proposal and get a supervisor."], ["Build", "Work through milestones with feedback and meetings."], ["Defend and publish", "Defend your work, then publish it in the department journal."]];
const features = [
  ["Versioned proposals", "Every approved or revised scope is saved as a permanent version."],
  ["Deadline tracking", "Milestones with automatic Overdue flags and progress bars."],
  ["Immutable history", "Submissions are never overwritten or deleted."],
  ["Real-time chat", "Private chat and instant notifications for each project team."],
  ["Meeting logs", "Minutes and action items with owners and deadlines."],
  ["Risk dashboard", "Spot projects in the danger zone at a glance."],
];
export default async function Home() {
  const u = await getUser();
  let stats = { journal: 0, projects: 0, supervisors: 0 }, latest: any[] = [];
  try {
    const [journal, projects, supervisors, l] = await Promise.all([
      prisma.journalSubmission.count({ where: { status: "PUBLISHED" } }), prisma.projectGroup.count(), prisma.user.count({ where: { roles: { has: "SUPERVISOR" }, status: "ACTIVE" } }),
      prisma.journalSubmission.findMany({ where: { status: "PUBLISHED" }, include: { group: { select: { title: true } } }, orderBy: { publishedAt: "desc" }, take: 3 }),
    ]);
    stats = { journal, projects, supervisors }; latest = l;
  } catch {}
  return (<>
    <section className="hero2">
      <img className="logo" src="/logo.png" alt="Pundra University of Science & Technology" />
      <div style={{ marginTop: 18 }}><span className="heroline">Learn for Life</span></div>
      <h1>PubSupervise</h1>
      <p>The thesis and project supervision platform of Pundra University of Science &amp; Technology. From proposal to defense to published research, in one place.</p>
      <div className="row" style={{ justifyContent: "center" }}>
        {u ? <Link className="btn white" href={panelFor[primaryRole(u.roles as string[])]}>Go to my dashboard</Link> : <><Link className="btn white" href="/login">Log in</Link><Link className="btn" style={{ background: "#00a651" }} href="/register">Student sign up</Link></>}
        <Link className="btn outline" href="/journal">Browse the Journal</Link></div>
    </section>
    <div className="stats"><div className="stat"><b>{stats.journal}</b><span>Published papers</span></div><div className="stat"><b>{stats.projects}</b><span>Projects</span></div><div className="stat"><b>{stats.supervisors}</b><span>Active supervisors</span></div></div>
    <section className="section"><h2>Built for everyone involved</h2><p className="sub">Four roles, each with a dashboard made for their work.</p>
      <div className="rolegrid">{roleCards.map(([r, t, i, d]) => <div key={r} className="card rolecard" style={{ borderTop: `4px solid ${ROLE_COLOR[r]}` }}><span className="ico" style={{ background: ROLE_COLOR[r] }}>{i}</span><h3>{t}</h3><p>{d}</p></div>)}</div></section>
    <section className="section"><h2>How it works</h2><p className="sub">Four steps from idea to publication.</p><div className="steps">{steps.map(([t, d], i) => <div className="step" key={t}><i>{i + 1}</i><h3 style={{ margin: "0 0 6px" }}>{t}</h3><p className="muted" style={{ margin: 0 }}>{d}</p></div>)}</div></section>
    <section className="section"><h2>Everything in one place</h2><p className="sub">Tools that keep projects on track.</p><div className="grid" style={{ margin: 0, padding: 0 }}>{features.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div></section>
    <section className="section"><div className="row" style={{ justifyContent: "space-between", alignItems: "end" }}><div><h2>Departmental Research Journal</h2><p className="sub" style={{ margin: 0 }}>Open to everyone. No login required.</p></div><Link className="btn" href="/journal">View all publications</Link></div>
      <div className="grid" style={{ margin: "20px 0 0", padding: 0 }}>{latest.length === 0 ? <div className="card"><p>Published theses and projects will appear here.</p></div> : latest.map((j) => <Link key={j.id} href={`/journal/${j.id}`} className="card"><span className="badge">{j.citationCode}</span><h3 style={{ marginTop: 10 }}>{j.group.title}</h3><p>{j.abstract.slice(0, 140)}{j.abstract.length > 140 ? "..." : ""}</p></Link>)}</div></section>
    {!u && <section className="cta"><h2>Ready to start your project?</h2><p>Create your student account and submit your proposal today.</p><Link className="btn white" href="/register">Get started</Link></section>}
    <footer className="footer"><img src="/logo.png" alt="PUB" /><div>Pundra University of Science &amp; Technology, Bogura, Bangladesh</div>
      <div style={{ margin: "8px 0" }}><Link href="/journal">Journal</Link>{!u && <><Link href="/login">Log in</Link><Link href="/register">Sign up</Link></>}</div><div style={{ opacity: 0.7 }}>PubSupervise | Learn for Life</div></footer>
  </>);
}
