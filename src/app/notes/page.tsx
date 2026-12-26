import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { NotesView } from "./notes-view";

export const metadata: Metadata = {
  title: "Your notes",
};

export default function NotesPage() {
  return (
    <main className="flex flex-1 flex-col items-center px-6 py-12">
      <Suspense
        fallback={
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Loading your notes…
          </p>
        }
      >
        <NotesView />
      </Suspense>
    </main>
  );
}
