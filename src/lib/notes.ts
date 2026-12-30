export const MAX_TITLE_LENGTH = 200;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Trims and validates a note title. Shared by the actions and the UI. */
export function cleanTitle(
  value: unknown
): { title: string } | { error: string } {
  const title = typeof value === "string" ? value.trim() : "";
  if (!title) return { error: "Title is required." };
  if (title.length > MAX_TITLE_LENGTH) {
    return { error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.` };
  }
  return { title };
}

/** Checks that a value looks like a Postgres uuid id. */
export function isValidNoteId(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}
