import { describe, expect, it } from "vitest";

import { cleanTitle, isValidNoteId, MAX_TITLE_LENGTH } from "./notes";

describe("cleanTitle", () => {
  it("trims and returns a valid title", () => {
    expect(cleanTitle("  Buy milk  ")).toEqual({ title: "Buy milk" });
  });

  it("rejects an empty string", () => {
    expect(cleanTitle("")).toEqual({ error: "Title is required." });
  });

  it("rejects whitespace-only titles", () => {
    expect(cleanTitle("   \n\t ")).toEqual({ error: "Title is required." });
  });

  it("rejects non-string input", () => {
    expect(cleanTitle(undefined)).toEqual({ error: "Title is required." });
    expect(cleanTitle(42)).toEqual({ error: "Title is required." });
  });

  it("accepts a title of exactly the maximum length", () => {
    const title = "a".repeat(MAX_TITLE_LENGTH);
    expect(cleanTitle(title)).toEqual({ title });
  });

  it("measures length after trimming", () => {
    const title = `  ${"a".repeat(MAX_TITLE_LENGTH)}  `;
    expect(cleanTitle(title)).toEqual({ title: "a".repeat(MAX_TITLE_LENGTH) });
  });

  it("rejects a title one character over the maximum", () => {
    expect(cleanTitle("a".repeat(MAX_TITLE_LENGTH + 1))).toEqual({
      error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
    });
  });
});

describe("isValidNoteId", () => {
  const id = "3f2f6a1e-8a4b-4f5e-9c1d-2b3a4c5d6e7f";

  it("accepts a uuid", () => {
    expect(isValidNoteId(id)).toBe(true);
  });

  it("accepts uppercase hex", () => {
    expect(isValidNoteId(id.toUpperCase())).toBe(true);
  });

  it("rejects non-uuids and non-strings", () => {
    expect(isValidNoteId("")).toBe(false);
    expect(isValidNoteId("not-a-uuid")).toBe(false);
    expect(isValidNoteId("3f2f6a1e-8a4b-4f5e-9c1d-2b3a4c5d6e7g")).toBe(false);
    expect(isValidNoteId(`${id}' or 1=1`)).toBe(false);
    expect(isValidNoteId(null)).toBe(false);
    expect(isValidNoteId(123)).toBe(false);
  });
});
