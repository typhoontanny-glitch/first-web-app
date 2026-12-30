import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>About this app</CardTitle>
          <CardDescription>
            A practice app used to verify the full web pipeline end to end.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
          <p>
            <code className="font-mono">first-web-app</code> started as a setup
            smoke test for Next.js, Tailwind CSS, shadcn/ui, GitHub, and Vercel.
            Phase 5 added Supabase: email + password auth and a private notes
            table protected by Row Level Security.
          </p>
          <p>
            Create an account, add a few notes, and they will show up only for
            you — every database request runs under your own session.
          </p>
        </CardContent>
      </Card>
      <Button asChild variant="outline">
        <Link href="/">
          <ArrowLeft /> Back to home
        </Link>
      </Button>
    </main>
  );
}
