import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const checks = [
  "Next.js 16 (App Router) + TypeScript",
  "Tailwind CSS 4",
  "shadcn/ui components (Button, Card, Input)",
  "GitHub + Vercel auto-deploy",
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-16">
      <div className="flex max-w-2xl flex-col items-center gap-4 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Phase 4 · Setup smoke test
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          First web app is alive
        </h1>
        <p className="text-lg text-muted-foreground">
          This throwaway app proves the whole pipeline works: pnpm, Next.js,
          Tailwind CSS, shadcn/ui, GitHub, and Vercel.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/about">
              Go to About <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a
              href="https://ui.shadcn.com/docs/components"
              target="_blank"
              rel="noreferrer"
            >
              Browse shadcn/ui
            </a>
          </Button>
        </div>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Stack checklist</CardTitle>
          <CardDescription>
            Everything below is rendered with Tailwind CSS and shadcn/ui.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ul className="flex flex-col gap-2 text-sm">
            {checks.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">
              Sample input
            </label>
            <Input id="email" type="email" placeholder="you@example.com" />
          </div>
        </CardContent>
        <CardFooter>
          <p className="text-xs text-muted-foreground">
            Edit <code className="font-mono">src/app/page.tsx</code>, commit,
            push — Vercel redeploys automatically.{" "}
            <span className="font-medium text-primary">Auto-deploy verified.</span>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
