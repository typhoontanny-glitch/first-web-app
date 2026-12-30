import { redirect } from "next/navigation";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import type { Note } from "@/lib/types";
import { NotesManager } from "./notes-manager";

export async function NotesView() {
  // Render at request time only (Next 16 Cache Components): the Supabase
  // client reads Date.now() to check token expiry, which can't be prerendered.
  await connection();

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  // The Proxy already redirects guests, but never trust that alone.
  if (claimsError || !claims?.sub) redirect("/login");

  const { data, error } = await supabase
    .from("notes")
    .select("id, user_id, title, created_at")
    .order("created_at", { ascending: false });

  return (
    <NotesManager
      email={String(claims.email ?? "")}
      notes={(data ?? []) as Note[]}
      loadError={error?.message ?? null}
    />
  );
}
