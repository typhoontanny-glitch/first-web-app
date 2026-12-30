import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Note } from "@/lib/types";

import { deleteNote, updateNote } from "./actions";
import { NoteItem } from "./note-item";

vi.mock("./actions", () => ({
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
}));

const note: Note = {
  id: "3f2f6a1e-8a4b-4f5e-9c1d-2b3a4c5d6e7f",
  user_id: "user-1",
  title: "Buy groceries",
  created_at: "2026-12-26T09:20:00.000Z",
};

beforeEach(() => {
  vi.mocked(updateNote).mockResolvedValue({ success: true });
  vi.mocked(deleteNote).mockResolvedValue({ success: true });
});

describe("NoteItem", () => {
  it("shows the title and the UTC creation date", () => {
    render(<NoteItem note={note} />);

    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
    expect(screen.getByText("26 Dec 2026, 09:20 UTC")).toBeInTheDocument();
  });

  it("opens the editor, saves the trimmed title and closes the editor", async () => {
    const user = userEvent.setup();
    render(<NoteItem note={note} />);

    await user.click(
      screen.getByRole("button", { name: "Edit note: Buy groceries" })
    );
    const input = screen.getByRole("textbox", { name: "Edit note title" });
    expect(input).toHaveValue("Buy groceries");

    await user.clear(input);
    await user.type(input, "  Buy oat milk  ");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(updateNote).toHaveBeenCalledWith(note.id, "Buy oat milk")
    );
    await waitFor(() =>
      expect(
        screen.queryByRole("textbox", { name: "Edit note title" })
      ).not.toBeInTheDocument()
    );
    expect(screen.getByText("26 Dec 2026, 09:20 UTC")).toBeInTheDocument();
  });

  it("cancels editing without calling the server", async () => {
    const user = userEvent.setup();
    render(<NoteItem note={note} />);

    await user.click(
      screen.getByRole("button", { name: "Edit note: Buy groceries" })
    );
    const input = screen.getByRole("textbox", { name: "Edit note title" });
    await user.clear(input);
    await user.type(input, "Something else");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(
      screen.queryByRole("textbox", { name: "Edit note title" })
    ).not.toBeInTheDocument();
    expect(updateNote).not.toHaveBeenCalled();

    // Reopening shows the original title, not the abandoned edit.
    await user.click(
      screen.getByRole("button", { name: "Edit note: Buy groceries" })
    );
    expect(
      screen.getByRole("textbox", { name: "Edit note title" })
    ).toHaveValue("Buy groceries");
  });

  it("refuses to save an empty or whitespace-only title", async () => {
    const user = userEvent.setup();
    render(<NoteItem note={note} />);

    await user.click(
      screen.getByRole("button", { name: "Edit note: Buy groceries" })
    );
    const input = screen.getByRole("textbox", { name: "Edit note title" });

    await user.clear(input);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Title can't be empty."
    );

    await user.type(input, "    ");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Title can't be empty."
    );

    expect(updateNote).not.toHaveBeenCalled();
  });

  it("shows the server error and stays in edit mode when saving fails", async () => {
    vi.mocked(updateNote).mockResolvedValue({ error: "Could not save." });
    const user = userEvent.setup();
    render(<NoteItem note={note} />);

    await user.click(
      screen.getByRole("button", { name: "Edit note: Buy groceries" })
    );
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save."
    );
    expect(
      screen.getByRole("textbox", { name: "Edit note title" })
    ).toBeInTheDocument();
  });

  it("deletes the note after the delete button is clicked", async () => {
    const user = userEvent.setup();
    render(<NoteItem note={note} />);

    await user.click(
      screen.getByRole("button", { name: "Delete note: Buy groceries" })
    );

    await waitFor(() => expect(deleteNote).toHaveBeenCalledWith(note.id));
  });

  it("shows the server error when deleting fails", async () => {
    vi.mocked(deleteNote).mockResolvedValue({ error: "Could not delete." });
    const user = userEvent.setup();
    render(<NoteItem note={note} />);

    await user.click(
      screen.getByRole("button", { name: "Delete note: Buy groceries" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not delete."
    );
    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
  });
});
