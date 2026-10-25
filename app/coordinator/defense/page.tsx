import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import DefenseView from "@/components/DefenseView";
export default async function Page() { if (!(await requireRole("COORDINATOR"))) redirect("/login"); return <DefenseView role="coordinator" />; }
