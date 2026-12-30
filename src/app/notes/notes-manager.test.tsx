import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Note } from "@/lib/types";

import { createNote, signOut } from "./actions";
import { NotesManager } from "./notes-manager";

vi.mock("./actions", () => ({
  createNote: vi.fn(),
  signOut: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
}));

const notes: Note[] = [
  {
    id: "3f2f6a1e-8a4b-4f5e-9c1d-2b3a4c5d6e7f",
    user_id: "user-1",
    title: "Buy groceries",
    created_at: "2026-12-26T09:20:00.000Z",
  },
  {
    id: "7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
    user_id: "user-1",
    title: "Call the dentist",
    created_at: "2026-12-26T10:00:00.000Z",
  },
];

beforeEach(() => {
  vi.mocked(createNote).mockResolvedValue({ success: true });
});

describe("NotesManager", () => {
  it("shows the signed-in email and the empty state when there are no notes", () => {
    render(
      <NotesManager email="ada@example.com" notes={[]} loadError={null} />
    );

    expect(screen.getByText(/ada@example\.com/)).toBeInTheDocument();
    expect(
      screen.getByText("No notes yet. Add your first one above.")
    ).toBeInTheDocument();
  });

  it("lists the notes instead of the empty state", () => {
    render(
      <NotesManager email="ada@example.com" notes={notes} loadError={null} />
    );

    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
    expect(screen.getByText("Call the dentist")).toBeInTheDocument();
    expect(
      screen.queryByText("No notes yet. Add your first one above.")
    ).not.toBeInTheDocument();
  });

  it("shows a load error instead of the empty state", () => {
    render(<NotesManager email="" notes={[]} loadError="connection lost" />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not load notes: connection lost"
    );
    expect(
      screen.queryByText("No notes yet. Add your first one above.")
    ).not.toBeInTheDocument();
    expect(screen.getByText(/your account/)).toBeInTheDocument();
  });

  it("refuses to create a note with a blank title", async () => {
    const user = userEvent.setup();
    render(
      <NotesManager email="ada@example.com" notes={[]} loadError={null} />
    );

    await user.type(screen.getByRole("textbox", { name: "Note title" }), "   ");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Write something first."
    );
    expect(createNote).not.toHaveBeenCalled();
  });

  it("creates a note with the trimmed title and clears the input", async () => {
    const user = userEvent.setup();
    render(
      <NotesManager email="ada@example.com" notes={[]} loadError={null} />
    );

    const input = screen.getByRole("textbox", { name: "Note title" });
    await user.type(input, "  Buy milk  ");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    await waitFor(() => expect(createNote).toHaveBeenCalledWith("Buy milk"));
    await waitFor(() => expect(input).toHaveValue(""));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the text and shows the error when creating fails", async () => {
    vi.mocked(createNote).mockResolvedValue({
      error: "You need to sign in again.",
    });
    const user = userEvent.setup();
    render(
      <NotesManager email="ada@example.com" notes={[]} loadError={null} />
    );

    const input = screen.getByRole("textbox", { name: "Note title" });
    await user.type(input, "Buy milk");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "You need to sign in again."
    );
    expect(input).toHaveValue("Buy milk");
  });

  it("renders a sign-out form labelled Sign out", () => {
    render(
      <NotesManager email="ada@example.com" notes={[]} loadError={null} />
    );

    expect(
      screen.getByRole("button", { name: "Sign out" })
    ).toBeInTheDocument();
    // The form's action is provided by the server action module.
    expect(signOut).toBeDefined();
  });
});
