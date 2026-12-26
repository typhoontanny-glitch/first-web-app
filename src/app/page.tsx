import Link from "next/link";
import { Suspense } from "react";
import { Check } from "lucide-react";

import { HomeAuthActions } from "@/components/home-auth-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const wired = [
  "Supabase Auth — email + password sign up and sign in",
  "Postgres notes table with Row Level Security",
  "Create, edit, and delete from Server Actions",
  "Sessions refreshed on every request by Next.js Proxy",
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-16">
      <div className="flex max-w-2xl flex-col items-center gap-4 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Phase 5 · Notes on Supabase
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Notes that only you can see
        </h1>
        <p className="text-lg text-muted-foreground">
          Sign up with email and password, then create, edit, and delete notes.
          Row Level Security in Postgres keeps every note private to its owner.
        </p>
        <Suspense
          fallback={
            <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
          }
        >
          <HomeAuthActions />
        </Suspense>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>What&apos;s wired up</CardTitle>
          <CardDescription>
            A real database and real auth behind this page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-2 text-sm">
            {wired.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
        <CardFooter>
          <p className="text-xs text-muted-foreground">
            Next.js · Tailwind CSS · shadcn/ui · Supabase ·{" "}
            <Link
              href="/about"
              className="underline underline-offset-4 hover:text-foreground"
            >
              About
            </Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
