"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Note } from "@/lib/types";
import { createNote, signOut } from "./actions";
import { NoteItem } from "./note-item";

const MAX_TITLE_LENGTH = 200;

type NotesManagerProps = {
  email: string;
  notes: Note[];
  loadError: string | null;
};

export function NotesManager({ email, notes, loadError }: NotesManagerProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Write something first.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await createNote(trimmed);
      if (result.error) {
        setError(result.error);
        return;
      }
      setTitle("");
      inputRef.current?.focus();
    });
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Your notes</h1>
          <p className="text-sm text-muted-foreground">
            Signed in as {email || "your account"} · only you can see these
          </p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>New note</CardTitle>
          <CardDescription>
            Short and sweet — up to {MAX_TITLE_LENGTH} characters.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                ref={inputRef}
                name="title"
                aria-label="Note title"
                placeholder="e.g. Buy groceries"
                maxLength={MAX_TITLE_LENGTH}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={pending}
              />
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Plus />
                )}
                Add note
              </Button>
            </div>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      {loadError ? (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load notes: {loadError}
        </p>
      ) : notes.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-center text-sm text-muted-foreground">
            No notes yet. Add your first one above.
          </CardContent>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id}>
              <NoteItem note={note} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
