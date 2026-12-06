import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ResoluteApp from "@/components/ResoluteApp";
import type { Plan } from "@/lib/types";

export default async function AppPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Ensure a profile row exists (the DB trigger also does this on signup).
  let plan: Plan = "free";
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();
  if (profile?.plan) {
    plan = profile.plan as Plan;
  } else {
    await supabase.from("profiles").upsert({ id: user.id, plan: "free" });
  }

  return (
    <ResoluteApp
      userId={user.id}
      email={user.email ?? ""}
      initialPlan={plan}
    />
  );
}
