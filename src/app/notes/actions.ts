"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";

const MAX_TITLE_LENGTH = 200;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cleanTitle(value: unknown) {
  const title = typeof value === "string" ? value.trim() : "";
  if (!title) return { error: "Title is required." };
  if (title.length > MAX_TITLE_LENGTH) {
    return { error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.` };
  }
  return { title };
}

/** Returns the verified user id, or an error string when not signed in. */
async function getVerifiedUserId() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) return { error: "You need to sign in again." };
  return { supabase, userId };
}

export async function createNote(titleInput: string): Promise<ActionResult> {
  const auth = await getVerifiedUserId();
  if ("error" in auth) return { error: auth.error };

  const parsed = cleanTitle(titleInput);
  if ("error" in parsed) return { error: parsed.error };

  const { error } = await auth.supabase
    .from("notes")
    .insert({ user_id: auth.userId, title: parsed.title });
  if (error) return { error: error.message };

  revalidatePath("/notes");
  return { success: true };
}

export async function updateNote(
  id: string,
  titleInput: string
): Promise<ActionResult> {
  if (!UUID_RE.test(id)) return { error: "Invalid note." };

  const auth = await getVerifiedUserId();
  if ("error" in auth) return { error: auth.error };

  const parsed = cleanTitle(titleInput);
  if ("error" in parsed) return { error: parsed.error };

  // RLS limits this update to the signed-in owner; no rows means not found.
  const { data, error } = await auth.supabase
    .from("notes")
    .update({ title: parsed.title })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "Note not found." };

  revalidatePath("/notes");
  return { success: true };
}

export async function deleteNote(id: string): Promise<ActionResult> {
  if (!UUID_RE.test(id)) return { error: "Invalid note." };

  const auth = await getVerifiedUserId();
  if ("error" in auth) return { error: auth.error };

  // RLS limits this delete to the signed-in owner; no rows means not found.
  const { data, error } = await auth.supabase
    .from("notes")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "Note not found." };

  revalidatePath("/notes");
  return { success: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
