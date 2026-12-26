"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Pencil, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Note } from "@/lib/types";
import { deleteNote, updateNote } from "./actions";

const MAX_TITLE_LENGTH = 200;

// Fixed locale and time zone so server and browser render the same text.
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function formatDate(iso: string) {
  return `${dateFormatter.format(new Date(iso))} UTC`;
}

export function NoteItem({ note }: { note: Note }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(note.title);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title can't be empty.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await updateNote(note.id, trimmed);
      if (result.error) {
        setError(result.error);
        return;
      }
      setEditing(false);
    });
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteNote(note.id);
      if (result.error) setError(result.error);
    });
  }

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-2">
        {editing ? (
          <form onSubmit={handleSave} className="flex flex-col gap-2 sm:flex-row">
            <Input
              aria-label="Edit note title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={MAX_TITLE_LENGTH}
              disabled={pending}
              autoFocus
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={pending}>
                {pending ? <Loader2 className="animate-spin" /> : <Check />}
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={pending}
                onClick={() => {
                  setEditing(false);
                  setTitle(note.title);
                  setError(null);
                }}
              >
                <X />
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm font-medium break-words">{note.title}</p>
              <p className="text-xs text-muted-foreground">
                {formatDate(note.created_at)}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Edit note: ${note.title}`}
                title="Edit"
                disabled={pending}
                onClick={() => {
                  setTitle(note.title);
                  setEditing(true);
                }}
              >
                <Pencil />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Delete note: ${note.title}`}
                title="Delete"
                disabled={pending}
                onClick={handleDelete}
              >
                {pending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Trash2 />
                )}
              </Button>
            </div>
          </div>
        )}
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
