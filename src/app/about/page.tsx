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
            A second route, rendered with the same layout and components.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
          <p>
            <code className="font-mono">first-web-app</code> exists only to
            verify the development pipeline end to end: local dev server,
            Tailwind CSS, shadcn/ui, GitHub, and Vercel auto-deploy.
          </p>
          <p>
            It is not a real product. Next up is Phase 5: a real database,
            authentication, and row-level security with Supabase.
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
