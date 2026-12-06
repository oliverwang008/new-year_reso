import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Entry point: send signed-in users to the app, everyone else to login.
export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  redirect(user ? "/app" : "/login");
}
