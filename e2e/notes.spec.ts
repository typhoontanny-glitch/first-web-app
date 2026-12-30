import { expect, test } from "@playwright/test";

// Each run signs up a fresh throwaway user with Gmail plus-addressing
// (e.g. you+e2e1234@gmail.com). Supabase rejects @example.com addresses.
// Set E2E_EMAIL_BASE to the part before "+" of a real Gmail address.
const emailBase = process.env.E2E_EMAIL_BASE ?? "typhoontanny";

test.describe("notes app", () => {
  test("signed-out visitors see the landing page and get redirected from /notes", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Notes that only you can see" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Create account" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();

    await page.goto("/notes");

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
  });

  test("sign up, create, edit, delete notes, sign out and sign back in", async ({
    page,
  }) => {
    const stamp = Date.now();
    const email = `${emailBase}+e2e${stamp}@gmail.com`;
    const password = `E2e-Pass-${stamp}!aA`;

    // Sign up. With email confirmation disabled, Supabase returns a session
    // and the form sends us straight to /notes.
    await page.goto("/signup");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();

    // Real network call to Supabase, so allow more than the default 5s.
    await expect(page).toHaveURL(/\/notes$/, { timeout: 20_000 });
    await expect(
      page.getByRole("heading", { name: "Your notes" })
    ).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
    await expect(
      page.getByText("No notes yet. Add your first one above.")
    ).toBeVisible();

    // Create a note.
    const newNoteInput = page.getByRole("textbox", { name: "Note title" });
    await newNoteInput.fill("Buy groceries E2E");
    await page.getByRole("button", { name: "Add note" }).click();
    await expect(
      page.getByText("Buy groceries E2E", { exact: true })
    ).toBeVisible();
    await expect(newNoteInput).toHaveValue("");

    // Edit it inline.
    await page
      .getByRole("button", { name: "Edit note: Buy groceries E2E" })
      .click();
    const editInput = page.getByRole("textbox", { name: "Edit note title" });
    await editInput.fill("Buy oat milk E2E");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(
      page.getByText("Buy oat milk E2E", { exact: true })
    ).toBeVisible();

    // It survives a full reload (saved in Postgres, not just React state).
    await page.reload();
    await expect(
      page.getByText("Buy oat milk E2E", { exact: true })
    ).toBeVisible();

    // Delete it and land back on the empty state.
    await page
      .getByRole("button", { name: "Delete note: Buy oat milk E2E" })
      .click();
    await expect(
      page.getByText("No notes yet. Add your first one above.")
    ).toBeVisible();

    // The home page knows we're signed in.
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Open your notes" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Create account" })
    ).toHaveCount(0);

    // Sign out from a freshly loaded page, then check /notes is protected.
    await page.goto("/notes");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/notes");
    await expect(page).toHaveURL(/\/login$/);

    // Wrong password is rejected with a visible error.
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("definitely-the-wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(
      page.locator('[role="alert"]').filter({
        hasText: "Invalid login credentials",
      })
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    // Correct password signs in and shows the (empty) notes list.
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/notes$/);
    await expect(
      page.getByRole("heading", { name: "Your notes" })
    ).toBeVisible();
    await expect(
      page.getByText("No notes yet. Add your first one above.")
    ).toBeVisible();

    // Leave the browser signed out.
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
