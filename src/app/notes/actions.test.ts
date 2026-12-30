import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { createNote, deleteNote, signOut, updateNote } from "./actions";

const NOTE_ID = "3f2f6a1e-8a4b-4f5e-9c1d-2b3a4c5d6e7f";
const USER_ID = "user-1";

type DbResult<T> = { data: T; error: { message: string } | null };
type Supabase = Awaited<ReturnType<typeof createClient>>;

type SetupOptions = {
  userId?: string | null;
  insertResult?: { error: { message: string } | null };
  updateResult?: DbResult<{ id: string } | null>;
  deleteResult?: DbResult<{ id: string } | null>;
};

/**
 * Mocks the Supabase server client with chainable query builders, mirroring
 * the calls the actions make:
 *   insert(...)                                  -> awaited directly
 *   update(...).eq("id", id).select("id").maybeSingle()
 *   delete().eq("id", id).select("id").maybeSingle()
 */
function setup(options: SetupOptions = {}) {
  const userId = options.userId === undefined ? USER_ID : options.userId;

  const insert = vi
    .fn()
    .mockResolvedValue(options.insertResult ?? { error: null });

  const updateMaybeSingle = vi
    .fn()
    .mockResolvedValue(
      options.updateResult ?? { data: { id: NOTE_ID }, error: null }
    );
  const updateSelect = vi.fn(() => ({ maybeSingle: updateMaybeSingle }));
  const updateEq = vi.fn(() => ({ select: updateSelect }));
  const update = vi.fn(() => ({ eq: updateEq }));

  const deleteMaybeSingle = vi
    .fn()
    .mockResolvedValue(
      options.deleteResult ?? { data: { id: NOTE_ID }, error: null }
    );
  const deleteSelect = vi.fn(() => ({ maybeSingle: deleteMaybeSingle }));
  const deleteEq = vi.fn(() => ({ select: deleteSelect }));
  const remove = vi.fn(() => ({ eq: deleteEq }));

  const from = vi.fn(() => ({ insert, update, delete: remove }));

  const getClaims = vi
    .fn()
    .mockResolvedValue(
      userId
        ? { data: { claims: { sub: userId } }, error: null }
        : { data: null, error: { message: "no session" } }
    );

  const signOutAuth = vi.fn().mockResolvedValue({ error: null });

  const supabase = {
    from,
    auth: { getClaims, signOut: signOutAuth },
  };

  vi.mocked(createClient).mockResolvedValue(supabase as unknown as Supabase);

  return {
    from,
    insert,
    update,
    updateEq,
    updateSelect,
    updateMaybeSingle,
    remove,
    deleteEq,
    deleteSelect,
    deleteMaybeSingle,
    getClaims,
    signOutAuth,
  };
}

describe("createNote", () => {
  it("trims the title and inserts a note for the signed-in user", async () => {
    const db = setup();

    await expect(createNote("  Buy milk  ")).resolves.toEqual({
      success: true,
    });

    expect(db.from).toHaveBeenCalledWith("notes");
    expect(db.insert).toHaveBeenCalledWith({
      user_id: USER_ID,
      title: "Buy milk",
    });
    expect(revalidatePath).toHaveBeenCalledWith("/notes");
  });

  it("rejects an empty title without touching the database", async () => {
    const db = setup();

    await expect(createNote("   ")).resolves.toEqual({
      error: "Title is required.",
    });

    expect(db.getClaims).not.toHaveBeenCalled();
    expect(db.insert).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("rejects a title longer than 200 characters", async () => {
    const db = setup();

    await expect(createNote("a".repeat(201))).resolves.toEqual({
      error: "Title must be 200 characters or fewer.",
    });

    expect(db.insert).not.toHaveBeenCalled();
  });

  it("accepts a title of exactly 200 characters", async () => {
    const db = setup();

    await expect(createNote("a".repeat(200))).resolves.toEqual({
      success: true,
    });

    expect(db.insert).toHaveBeenCalledWith({
      user_id: USER_ID,
      title: "a".repeat(200),
    });
  });

  it("refuses when no user is signed in", async () => {
    const db = setup({ userId: null });

    await expect(createNote("Buy milk")).resolves.toEqual({
      error: "You need to sign in again.",
    });

    expect(db.insert).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("passes through a database error and does not revalidate", async () => {
    setup({ insertResult: { error: { message: "permission denied" } } });

    await expect(createNote("Buy milk")).resolves.toEqual({
      error: "permission denied",
    });

    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("updateNote", () => {
  it("rejects an invalid id before checking the session", async () => {
    const db = setup();

    await expect(updateNote("not-a-uuid", "New title")).resolves.toEqual({
      error: "Invalid note.",
    });

    expect(db.getClaims).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });

  it("updates the trimmed title scoped to the note id", async () => {
    const db = setup();

    await expect(updateNote(NOTE_ID, "  New title  ")).resolves.toEqual({
      success: true,
    });

    expect(db.update).toHaveBeenCalledWith({ title: "New title" });
    expect(db.updateEq).toHaveBeenCalledWith("id", NOTE_ID);
    expect(revalidatePath).toHaveBeenCalledWith("/notes");
  });

  it("reports not found when RLS hides the row", async () => {
    setup({ updateResult: { data: null, error: null } });

    await expect(updateNote(NOTE_ID, "New title")).resolves.toEqual({
      error: "Note not found.",
    });

    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("rejects an empty title without updating", async () => {
    const db = setup();

    await expect(updateNote(NOTE_ID, "  ")).resolves.toEqual({
      error: "Title is required.",
    });

    expect(db.update).not.toHaveBeenCalled();
  });

  it("refuses when no user is signed in", async () => {
    const db = setup({ userId: null });

    await expect(updateNote(NOTE_ID, "New title")).resolves.toEqual({
      error: "You need to sign in again.",
    });

    expect(db.update).not.toHaveBeenCalled();
  });

  it("passes through a database error", async () => {
    setup({
      updateResult: { data: null, error: { message: "connection lost" } },
    });

    await expect(updateNote(NOTE_ID, "New title")).resolves.toEqual({
      error: "connection lost",
    });
  });
});

describe("deleteNote", () => {
  it("rejects an invalid id before checking the session", async () => {
    const db = setup();

    await expect(deleteNote("1")).resolves.toEqual({
      error: "Invalid note.",
    });

    expect(db.getClaims).not.toHaveBeenCalled();
    expect(db.remove).not.toHaveBeenCalled();
  });

  it("deletes the note scoped to its id", async () => {
    const db = setup();

    await expect(deleteNote(NOTE_ID)).resolves.toEqual({ success: true });

    expect(db.remove).toHaveBeenCalledTimes(1);
    expect(db.deleteEq).toHaveBeenCalledWith("id", NOTE_ID);
    expect(revalidatePath).toHaveBeenCalledWith("/notes");
  });

  it("reports not found when RLS hides the row", async () => {
    setup({ deleteResult: { data: null, error: null } });

    await expect(deleteNote(NOTE_ID)).resolves.toEqual({
      error: "Note not found.",
    });

    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("refuses when no user is signed in", async () => {
    const db = setup({ userId: null });

    await expect(deleteNote(NOTE_ID)).resolves.toEqual({
      error: "You need to sign in again.",
    });

    expect(db.remove).not.toHaveBeenCalled();
  });

  it("passes through a database error", async () => {
    setup({
      deleteResult: { data: null, error: { message: "connection lost" } },
    });

    await expect(deleteNote(NOTE_ID)).resolves.toEqual({
      error: "connection lost",
    });
  });
});

describe("signOut", () => {
  it("signs out of Supabase and redirects to /login", async () => {
    const db = setup();

    await signOut();

    expect(db.signOutAuth).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledWith("/login");
  });
});
