import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import CoordinatorClient from "./client";
export default async function Page() {
  const u = await requireRole("COORDINATOR"); if (!u) redirect("/login");
  return <CoordinatorClient />;
}
